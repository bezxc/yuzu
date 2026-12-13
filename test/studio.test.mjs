import { test } from 'node:test'
import assert from 'node:assert/strict'
import { files, themes } from '../scripts/artifacts.mjs'
import { catalog } from '../scripts/catalog.mjs'
import { createThemeEngine } from '../src/theme/engine.mjs'

const { compose, defaults, settings, still } = createThemeEngine(catalog)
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
  const images = (css) => css.match(/--capy-(?:lake|cast):url[^\n]+/g)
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
    assert.equal(t.colors.accentSurface, accent + '2a')
    assert.deepEqual(t.variants, theme.variants)
  }
})
test('Every scene, weather, accessory and motion combination fits the CSS budget', () => {
  for (const scene of Object.keys(catalog.options.scene))
    for (const weather of [false, true])
      for (const hat of Object.keys(catalog.options.hat))
        for (const speed of Object.keys(catalog.options.speed)) {
          const { css } = compose({ scene, weather, hat, speed, size: 140 }).theme
          assert.ok(css.length <= 100000, [scene, weather, hat, speed].join(' '))
          assert.ok(css.includes('clamp(49px,7.3vh,70px) * 1.4'))
          const art = [
            ...css.matchAll(/--capy-(?:lake|cast):url\("data:image\/svg\+xml,([^"]+)"\)/g),
          ].map((m) => decodeURIComponent(m[1]).replaceAll("'", '"'))
          assert.equal(art.length, speed === 'off' ? 2 : 4)
          const [lake, actor] = art
          assert.equal(lake.includes('id="sakura"'), scene === 'sakura')
          assert.equal(lake.includes('id="snow53"'), scene === 'winter' && weather)
          assert.equal(lake.includes('#ffb4bc'), scene === 'sakura' && weather)
          const expected = scene === 'winter' && hat === 'orange' ? 'frosted' : hat
          for (const [key, part] of Object.entries(catalog.accessories)) {
            const flat = (x) => still(x).replace(/\s+/g, '')
            assert.equal(flat(actor).includes(flat(part)), key === expected, expected + ' / ' + key)
          }
          for (const svg of art.slice(-2)) assert.doesNotMatch(svg, /<animate/)
          if (speed === 'off') assert.doesNotMatch(css, /@keyframes yuzu-/)
          if (speed === 'slow') assert.ok(lake.includes('dur="6.93s"'))
          for (const svg of art) {
            const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
            for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.has(id), id)
          }
        }
})
