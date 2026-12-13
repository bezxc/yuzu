// Run a private, headless Chrome with a fresh profile and no debugging port.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { catalog } from './catalog.mjs'
import { previewPage } from './pages.mjs'
import { createThemeEngine } from '../src/theme/engine.mjs'

const chrome =
  process.env.CHROME_PATH ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : 'google-chrome')
const config = { scene: 'winter', hat: 'beanie' }
const { compose } = createThemeEngine(catalog)
const baseline = process.argv[2]
const themes = baseline
  ? { previous: JSON.parse(readFileSync(baseline, 'utf8')).css }
  : { base: catalog.base.css, off: compose({ ...config, speed: 'off' }).theme.css }
if (baseline && typeof themes.previous !== 'string') throw Error('Expected a theme JSON with CSS')
themes.current = compose(config).theme.css
const poses = ['idle', 'busy', 'bath']
const rounds = 3
const duration = 5000

// Only one DevTools request is outstanding. Ignore unsolicited events.
function protocol(child) {
  let id = 0
  let buffer = ''
  const input = child.stdio[4].setEncoding('utf8')[Symbol.asyncIterator]()
  return async (method, params = {}, sessionId) => {
    child.stdio[3].write(JSON.stringify({ id: ++id, method, params, sessionId }) + '\0')
    while (true) {
      const end = buffer.indexOf('\0')
      if (end < 0) {
        const { value, done } = await input.next()
        if (done) throw Error('Chrome closed during ' + method)
        buffer += value
        continue
      }
      const message = JSON.parse(buffer.slice(0, end))
      buffer = buffer.slice(end + 1)
      if (message.id !== id) continue
      if (message.error) throw Error(message.error.message)
      return message.result
    }
  }
}

async function measure(send, css, pose) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const page = (method, params) => send(method, params, sessionId)
  await page('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 820,
    deviceScaleFactor: 2,
    mobile: false,
  })
  await page('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  })
  const { frameTree } = await page('Page.getFrameTree')
  await page('Page.setDocumentContent', { frameId: frameTree.frame.id, html: previewPage('') })
  const check = await page('Runtime.evaluate', {
    expression: `document.querySelector('#theme').textContent = ${JSON.stringify(css)};
      show('${pose}'); document.visibilityState`,
  })
  if (check.result.value !== 'visible') throw Error('Preview did not start')
  await page('Performance.enable')
  await wait(1800)
  async function sample() {
    const { metrics } = await page('Performance.getMetrics')
    const { processInfo } = await send('SystemInfo.getProcessInfo')
    const task = metrics.find((m) => m.name === 'TaskDuration').value
    return {
      time: performance.now(),
      task,
      cpu: new Map(processInfo.map((p) => [p.id, p.cpuTime])),
    }
  }
  const start = await sample()
  await wait(duration)
  const end = await sample()
  await send('Target.closeTarget', { targetId })
  let cpu = 0
  for (const [id, seconds] of end.cpu) {
    if (start.cpu.has(id)) cpu += seconds - start.cpu.get(id)
  }
  const elapsed = (end.time - start.time) / 1000
  return { cpu: (100 * cpu) / elapsed, main: (100 * (end.task - start.task)) / elapsed }
}

const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)].toFixed(1)

async function compare(send, pose) {
  const samples = Object.fromEntries(Object.keys(themes).map((key) => [key, []]))
  for (let round = 0; round < rounds; round++) {
    const order = Object.keys(themes)
    if (round % 2) order.reverse()
    for (const key of order) {
      const result = await measure(send, themes[key], pose)
      samples[key].push(result)
      console.log(pose, key, round + 1, result.cpu.toFixed(1) + '% CPU')
    }
  }
  return Object.entries(samples).map(([variant, runs]) => ({
    pose,
    variant,
    'CPU %': median(runs.map((r) => r.cpu)),
    'Main thread %': median(runs.map((r) => r.main)),
  }))
}

const profile = mkdtempSync(join(tmpdir(), 'yuzu-bench-'))
const child = spawn(
  chrome,
  [
    '--headless',
    '--remote-debugging-pipe',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--user-data-dir=' + profile,
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
)
const closed = once(child, 'close').catch(() => {})
try {
  await once(child, 'spawn')
  const send = protocol(child)
  console.log((await send('Browser.getVersion')).product, '1280 × 820, DPR 2, Winter Beanie')
  const rows = []
  for (const pose of poses) rows.push(...(await compare(send, pose)))
  console.table(rows)
  await send('Browser.close')
} finally {
  if (child.exitCode === null) child.kill()
  await closed
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 })
}
