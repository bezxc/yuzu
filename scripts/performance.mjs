import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import { previewPage } from './pages.mjs'
import { withChrome, traceFrames } from './perf/chrome.mjs'
import { measureDelta, residentMiB, median } from './perf/metrics.mjs'
import { scenarios, startPreview, previewStatus, validatePreview } from './perf/scenarios.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    interface: { type: 'boolean' },
    rest: { type: 'boolean' },
    layers: { type: 'boolean' },
    pose: { type: 'string' },
    rounds: { type: 'string', default: '3' },
    seconds: { type: 'string', default: '5' },
    trace: { type: 'boolean' },
    json: { type: 'boolean' },
  },
})
const poses = ['idle', 'busy', 'bath']
const rounds = Number(values.rounds)
const seconds = Number(values.seconds)
if (!Number.isSafeInteger(rounds) || rounds < 1 || !Number.isSafeInteger(seconds) || seconds < 1)
  throw Error('Use positive integers for --rounds and --seconds')
if (values.pose !== undefined && !poses.includes(values.pose))
  throw Error('Choose --pose idle, busy or bath')
const comparisons = [values['interface'], values.layers, values.rest].filter(Boolean)
if (positionals.length + comparisons.length > 1)
  throw Error('Choose one of --interface, --layers, --rest or a previous theme JSON')
const options = { compareInterface: values['interface'], layers: values.layers, rest: values.rest }
if (positionals.length) {
  options.previous = JSON.parse(readFileSync(positionals[0], 'utf8')).css
  if (typeof options.previous !== 'string') throw Error('Expected a theme JSON with CSS')
}
const viewport = { width: 1280, height: 820, deviceScaleFactor: 2, mobile: false }
const html = previewPage('')
const log = values.json ? console.error : console.log

async function measure(send, pose, name, scenario, trace) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const page = (method, params) => send(method, params, sessionId)
  async function evaluate(expression) {
    const { result, exceptionDetails } = await page('Runtime.evaluate', {
      expression,
      returnByValue: true,
    })
    if (exceptionDetails)
      throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
    return result.value
  }
  await page('Emulation.setDeviceMetricsOverride', viewport)
  await page('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  })
  const { frameTree } = await page('Page.getFrameTree')
  await page('Page.setDocumentContent', { frameId: frameTree.frame.id, html })
  await evaluate(`(${startPreview})(${JSON.stringify(scenario.css)}, "${pose}")`)
  await page('Performance.enable')
  await wait(1800)
  const status = () => evaluate(`(${previewStatus})()`)
  if (scenario.rest) {
    const active = await status()
    if (!active.animated) throw Error('Auto did not start')
    await wait(11000)
  }
  const initial = await status()
  validatePreview(pose, name, scenario, initial)
  async function sample() {
    const { metrics } = await page('Performance.getMetrics')
    const { processInfo } = await send('SystemInfo.getProcessInfo')
    return {
      time: performance.now(),
      metrics: Object.fromEntries(metrics.map((m) => [m.name, m.value])),
      processes: processInfo,
    }
  }
  const start = await sample()
  await wait(seconds * 1000)
  const end = await sample()
  const final = await status()
  validatePreview(pose, name, scenario, final)
  if (pose === 'busy' && final.steps <= initial.steps)
    throw Error('Streaming stopped during measurement')
  const result = {
    ...measureDelta(start, end),
    rssMiB: residentMiB(end.processes),
    updates: final.steps - initial.steps,
  }
  if (trace) result.trace = await traceFrames(send)
  await send('Target.closeTarget', { targetId })
  return result
}

async function compare(send, pose) {
  const variants = scenarios(pose, options)
  const samples = Object.fromEntries(Object.keys(variants).map((key) => [key, []]))
  for (let round = 0; round < rounds; round++) {
    const keys = Object.keys(variants)
    const offset = round % keys.length
    const order = keys.slice(offset).concat(keys.slice(0, offset))
    for (const key of order) {
      const result = await measure(send, pose, key, variants[key], values.trace && round === 0)
      samples[key].push(result)
      log(
        pose,
        key,
        round + 1,
        result.total.toFixed(1) + '% CPU',
        result.main.toFixed(1) + '% main',
      )
    }
  }
  return Object.entries(samples).map(([variant, runs]) => ({ pose, variant, runs }))
}

function tables(rows) {
  function display(columns) {
    console.table(
      rows.map(({ pose, variant, runs }) => {
        const row = { pose, variant }
        for (const [key, label] of Object.entries(columns)) {
          const value = median(runs.map((run) => run[key]))
          row[label] = value === null ? 'n/a' : +value.toFixed(2)
        }
        if (columns.total) {
          const totals = runs.map((run) => run.total)
          row['CPU range'] = Math.min(...totals).toFixed(1) + '–' + Math.max(...totals).toFixed(1)
        }
        return row
      }),
    )
  }
  display({
    total: 'CPU %',
    render: 'Renderer + GPU %',
    renderer: 'Renderer %',
    gpu: 'GPU proc %',
    browser: 'Browser %',
    other: 'Other %',
    main: 'Main %',
    rssMiB: 'RSS MiB',
    heapMiB: 'JS MiB',
  })
  display({
    styles: 'Styles/s',
    styleMs: 'Style ms/s',
    layouts: 'Layouts/s',
    layoutMs: 'Layout ms/s',
    updates: 'Text updates',
  })
  if (values.trace) {
    log(
      'Separate 2 s trace, drawn and dropped frame events, paint events and summed paint duration',
    )
    console.table(
      rows.map(({ pose, variant, runs }) => {
        const { paintMs, ...counts } = runs[0].trace
        return { pose, variant, ...counts, paintMs: +paintMs.toFixed(2) }
      }),
    )
  }
}

await withChrome(async (send) => {
  const { product } = await send('Browser.getVersion')
  log(product, '1280 × 820, DPR 2, Winter Beanie,', rounds, '×', seconds, 's')
  await wait(2500)
  const rows = []
  for (const pose of values.pose ? [values.pose] : poses) rows.push(...(await compare(send, pose)))
  if (values.json) console.log(JSON.stringify({ product, viewport, rounds, seconds, rows }))
  else tables(rows)
})
