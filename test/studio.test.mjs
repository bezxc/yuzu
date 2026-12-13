import { test } from 'node:test'
import assert from 'node:assert/strict'
import { files, themes } from '../scripts/artifacts.mjs'
import { catalog } from '../scripts/catalog.mjs'
import { breakdown, configurations, measureBudget } from '../scripts/budget.mjs'
import { chatSizes, createThemeEngine } from '../src/theme/engine.mjs'

const { compose, defaults, settings, still, cssLimit } = createThemeEngine(catalog)
const theme = themes.get('space-capybara-yuzu.json')
const winterTheme = themes.get('space-capybara-yuzu-winter.json')
const studio = files.get('dist/studio.html')
const accents = Object.keys(catalog.options.accent)

test('Studio is self-contained with one inline module', () => {
  assert.equal(studio.match(/<script/g)?.length, 1)
  assert.equal(studio.match(/<\/script>/g)?.length, 1)
  assert.doesNotMatch(studio, /\/\* (?:THEME_MODULE|STUDIO_\w+) \*\/|(?:href|src)="https?:/)
  assert.match(studio, /frame.srcdoc = mockup/)
  assert.deepEqual(compose(defaults).theme, theme)
  assert.deepEqual(compose({ scene: 'winter' }).theme, winterTheme)
})

test('The small Studio frame gets the same art without the T3 window height cutoffs', () => {
  const { theme, previewCss } = compose({ scene: 'winter', hat: 'beanie' })
  const embedded = previewCss()
  assert.match(theme.css, /min-height:440px/)
  assert.match(theme.css, /max-height:555px/)
  assert.doesNotMatch(embedded, /min-height:440px|max-height:555px/)
  const images = (css) => css.match(/--capy-(?:still-)?(?:lake|effects|cast|bath|idle):url[^\n]+/g)
  assert.deepEqual(images(embedded), images(theme.css))
})

test('Stored settings are validated before CSS generation', () => {
  assert.deepEqual(settings(null), defaults)
  assert.deepEqual(
    settings({
      scene: 'other',
      speed: '',
      weather: 'false',
      hat: '__proto__',
      accent: 'red;',
      size: 300,
    }),
    defaults,
  )
  for (const accent of accents) {
    const t = compose({ accent }).theme
    assert.equal(t.colors.accent, accent)
    assert.equal(t.colors.focus, accent)
    assert.equal(t.colors.accentSurface, accent + '24')
    assert.equal(t.colors.terminalSelection, accent + '49')
    assert.ok(t.css.includes('--yuzu-accent:' + accent))
    assert.deepEqual(t.variants, theme.variants)
  }
})

test('All Studio exports fit the T3 Code CSS budget across sizes and accents', () => {
  const { count, largest } = measureBudget()
  const combinations = Object.values(catalog.options).reduce(
    (n, choices) => n * Object.keys(choices).length,
    1,
  )
  const slider = studio.match(/<input [^>]*id="size"[^>]*>/)[0]
  const [min, max, step] = ['min', 'max', 'step'].map((key) =>
    Number(slider.match(new RegExp(key + '="([0-9]+)"'))[1]),
  )
  assert.deepEqual(
    chatSizes,
    Array.from({ length: (max - min) / step + 1 }, (_, i) => min + step * i),
  )
  assert.equal(count, combinations * 2 * chatSizes.length)
  assert.ok(largest.total <= cssLimit, JSON.stringify(largest))
  assert.equal(largest.free, cssLimit - largest.total)
  const off = breakdown(compose({ speed: 'off' }).theme.css)
  assert.equal(off.effects + off.actor + off.bath + off.idle, 0)
  assert.ok(off.stillActor > 0 && off.landscape > 0 && off.stillEffects > 0)
})

test('Each export includes only the selected scene, weather, accessory and motion', () => {
  const cases = configurations({ accent: [defaults.accent], size: [140] })
  for (const config of cases) {
    const { scene, weather, hat, speed } = config
    const { css } = compose(config).theme
    assert.ok(css.includes('clamp(49px,7.3vh,70px) * 1.4'))
    const art = [
      ...css.matchAll(
        /--capy-(?:still-)?(?:lake|effects|cast|bath|idle):url\("data:image\/svg\+xml,([^"]+)"\)/g,
      ),
    ].map((m) => decodeURIComponent(m[1]).replaceAll("'", '"'))
    assert.equal(art.length, speed === 'off' ? 3 : 7)
    const [lake, effects, actor, bath, idle] = art
    assert.doesNotMatch(lake, /<animate|#mist|#citrus|#snow/)
    assert.doesNotMatch(effects, /#pine|#roof|#stone|#screen/)
    assert.equal(lake.includes('id="sakura"'), scene === 'sakura')
    assert.equal(effects.includes('id="snow53"'), scene === 'winter' && weather)
    assert.equal(effects.includes('#ffb4bc'), scene === 'sakura' && weather)
    const expected = scene === 'winter' && hat === 'orange' ? 'frosted' : hat
    assert.equal(actor.includes('id="orange"'), hat === 'orange')
    assert.doesNotMatch(art.at(-1), /id="breath"|id="tilt"|id="blink"|<g opacity="0"/)
    for (const [key, part] of Object.entries(catalog.accessories)) {
      const flat = (x) => still(x).replace(/\s+/g, '')
      assert.equal(flat(actor).includes(flat(part)), key === expected, expected + ' / ' + key)
      if (bath) assert.equal(flat(bath).includes(flat(part)), key === expected, 'bath / ' + key)
      if (idle) assert.equal(flat(idle).includes(flat(part)), key === expected, 'idle / ' + key)
    }
    for (const svg of art.slice(-2)) assert.doesNotMatch(svg, /<animate/)
    if (speed === 'off') assert.doesNotMatch(css, /@keyframes yuzu-/)
    if (idle) {
      assert.ok(idle.includes(speed === 'slow' ? 'dur="49.5s"' : 'dur="30s"'))
      assert.ok(actor.includes(speed === 'slow' ? 'dur="45.738s"' : 'dur="27.72s"'))
      const catchPeriod = speed === 'slow' ? '46.035s' : '27.9s'
      assert.equal(actor.includes(`dur="${catchPeriod}"`), hat === 'orange')
    }
    if (speed === 'slow') {
      assert.ok(effects.includes('dur="6.93s"'))
      assert.ok(bath.includes('dur="19.8s"'))
      assert.ok(idle.includes('dur="7.755s"'))
    }
    for (const svg of art) {
      const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
      for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.has(id), id)
    }
  }
})

test('Size and accent changes reuse the encoded artwork', () => {
  let reads = 0
  const engine = createThemeEngine({
    ...catalog,
    get actors() {
      reads++
      return catalog.actors
    },
  })
  engine.compose()
  const initial = reads
  assert.ok(initial > 0)
  engine.compose({ size: 125 })
  engine.compose({ size: 125, accent: '#99dbc3' }).previewCss()
  assert.equal(reads, initial)
  engine.compose({ hat: 'beanie' })
  assert.ok(reads > initial)
})

test('Reusing the last artwork preserves the exported theme after switching settings', () => {
  const edited = { hat: 'beanie', scene: 'winter', speed: 'slow', weather: false }
  const engine = createThemeEngine(catalog)
  for (const change of [
    {},
    { size: 135 },
    { accent: '#99dbc3' },
    { weather: true },
    { scene: 'sakura' },
    { hat: 'frog' },
    { speed: 'off' },
    {},
  ]) {
    const config = { ...edited, ...change }
    const expected = createThemeEngine(catalog).compose(config)
    const actual = engine.compose(config)
    assert.deepEqual(actual.theme, expected.theme)
    assert.equal(actual.previewCss(), expected.previewCss())
  }
})

test('Auto rests per pose and reuses the same still artwork as Off', () => {
  const { css } = compose().theme
  assert.equal(defaults.speed, 'auto')
  const stillImages = (css) => css.match(/--capy-still-(?:effects|cast):url[^\n]+/g)
  assert.deepEqual(stillImages(css), stillImages(compose({ speed: 'off' }).theme.css))
  for (const pose of catalog.states.slice(1)) {
    assert.ok(css.includes('--capy-rest:yuzu-rest-' + pose))
    assert.ok(
      css.includes('@keyframes yuzu-rest-' + pose + '{to{background:var(--capy-still-cast)'),
    )
  }
  assert.match(
    css,
    /--capy-column 0s linear 140ms allow-discrete,--capy-active 0s linear 140ms allow-discrete/,
  )
  assert.match(css, /var\(--capy-rest\) 0s 12s forwards/)
  assert.match(css, /yuzu-rest-bath 0s 12s forwards/)
  assert.match(css, /yuzu-rest-lake 0s 12s forwards/)
  assert.match(css, /--yuzu-pulses:3;--yuzu-sparks:6/)
  for (const speed of ['normal', 'slow', 'off']) {
    assert.equal(settings({ speed }).speed, speed)
    assert.doesNotMatch(compose({ speed }).theme.css, /@keyframes yuzu-rest-|--yuzu-pulses:/)
  }
})
