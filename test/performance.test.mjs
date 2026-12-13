import { test } from 'node:test'
import assert from 'node:assert/strict'
import { measureDelta, median } from '../scripts/perf/metrics.mjs'
import { scenarios, validatePreview } from '../scripts/perf/scenarios.mjs'
import { catalog } from '../scripts/catalog.mjs'

test('CPU accounting matches stable PIDs, sums renderers and normalizes by wall time', () => {
  const processes = ['browser', 'renderer', 'renderer', 'GPU', 'network', 'renderer'].map(
    (type, id) => ({ type, id, cpuTime: 2 }),
  )
  const metrics = {
    TaskDuration: 1,
    RecalcStyleCount: 5,
    RecalcStyleDuration: 0.5,
    LayoutCount: 10,
    LayoutDuration: 1,
    JSHeapUsedSize: 0,
  }
  const start = { time: 1000, processes, metrics }
  const end = {
    time: 3000,
    processes: [
      ...processes
        .slice(0, 5)
        .reverse()
        .map((p) => ({ ...p, cpuTime: 2.25 })),
      { id: 6, type: 'renderer', cpuTime: 100 },
    ],
    metrics: {
      TaskDuration: 1.75,
      RecalcStyleCount: 17,
      RecalcStyleDuration: 0.75,
      LayoutCount: 12,
      LayoutDuration: 1.125,
      JSHeapUsedSize: 2 * 1024 ** 2,
    },
  }
  assert.deepEqual(measureDelta(start, end), {
    total: 62.5,
    render: 37.5,
    browser: 12.5,
    renderer: 25,
    gpu: 12.5,
    other: 12.5,
    main: 37.5,
    styles: 6,
    styleMs: 125,
    layouts: 1,
    layoutMs: 62.5,
    heapMiB: 2,
  })
})

test('Median handles even and odd sample sizes and missing memory readings', () => {
  assert.equal(median([9, 1, 3]), 3)
  assert.equal(median([null, 9, 3]), 6)
  assert.equal(median([null, null]), null)
})

test('The interface comparison leaves scene and character artwork unchanged', () => {
  const { full, frozen, artOnly } = scenarios('busy', { compareInterface: true })
  const art = (css) => css.match(/--capy-(?:still-)?(?:lake|effects|bath|cast|idle):url[^\n]+/g)
  assert.ok(full.css.startsWith(catalog.shell))
  assert.ok(frozen.css.startsWith(full.css))
  assert.doesNotMatch(artOnly.css, /yuzu-rim|yuzu-spark|--yuzu-accent/)
  assert.equal(art(full.css).length, 7)
  assert.deepEqual(art(artOnly.css), art(full.css))
  assert.equal(scenarios('idle', { compareInterface: true }).frozen, undefined)
})

test('The busy benchmark rejects a missing caret, a stalled stream or an unexpected effect', () => {
  const { full, staticRim, staticCaret } = scenarios('busy', { layers: true })
  const status = { visible: true, actor: true, scene: false, steps: 7, rim: true, caret: true }
  validatePreview('busy', 'full', full, status)
  assert.throws(() => validatePreview('busy', 'full', full, { ...status, caret: false }), /effects/)
  assert.throws(() => validatePreview('busy', 'full', full, { ...status, steps: 0 }), /stalled/)
  assert.throws(() => validatePreview('busy', 'staticRim', staticRim, status), /effects/)
  validatePreview('busy', 'staticRim', staticRim, { ...status, rim: false })
  validatePreview('busy', 'staticCaret', staticCaret, { ...status, caret: false })
})

test('Layer controls independently hide the character and the landscape', () => {
  const { noActor, noScene, noLandscape, noEffects } = scenarios('bath', { layers: true })
  const status = { visible: true, actor: false, scene: true, effects: true }
  validatePreview('bath', 'noLandscape', noLandscape, { ...status, actor: true, scene: false })
  validatePreview('bath', 'noEffects', noEffects, { ...status, actor: true, effects: false })
  assert.match(noScene.css, /--capy-effects:none!important/)
  assert.match(noEffects.css, /--capy-effects:none!important/)
  assert.match(noLandscape.css, /--capy-lake:none!important/)
  validatePreview('bath', 'noActor', noActor, status)
  assert.throws(() => validatePreview('bath', 'noScene', noScene, status), /artwork/)
  assert.match(noActor.css, /--capy-bath:none!important/)
  assert.match(noScene.css, /--capy-lake:none!important/)
  assert.match(scenarios('idle', { layers: true }).noActor.css, /--capy-idle:none!important/)
})

test('Rest comparison waits for still artwork and keeps Normal continuous', () => {
  const { normal, auto } = scenarios('bath', { rest: true })
  assert.doesNotMatch(normal.css, /@keyframes yuzu-rest-/)
  assert.match(auto.css, /@keyframes yuzu-rest-bath/)
  const status = { visible: true, actor: true, scene: true, effects: true, animated: false }
  validatePreview('bath', 'auto', auto, status)
  for (const active of [{ animated: true }, { running: true }]) {
    assert.throws(() => validatePreview('bath', 'auto', auto, { ...status, ...active }), /settle/)
  }
})
