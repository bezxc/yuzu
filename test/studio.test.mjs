import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog, studio, theme, winterTheme } from '../src/export.mjs'
import { makeTheme, defaults, settings, accents, still } from '../src/theme.mjs'

test('Студия содержит автономный редактор и один встроенный модуль', () => {
  assert.equal(studio.match(/<script/g)?.length, 1)
  assert.equal(studio.match(/<\/script>/g)?.length, 1)
  assert.doesNotMatch(studio, /\/\* (?:THEME_MODULE|STUDIO_\w+) \*\/|(?:href|src)="https?:/)
  assert.match(studio, /frame.srcdoc = mockup/)
  assert.deepEqual(makeTheme(catalog, defaults), theme)
  assert.deepEqual(makeTheme(catalog, { scene: 'winter' }), winterTheme)
})
test('Сохранённые настройки проверяются до вставки в CSS', () => {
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
    const t = makeTheme(catalog, { accent })
    assert.equal(t.colors.accent, accent)
    assert.equal(t.colors.focus, accent)
    assert.equal(t.colors.accentSurface, accent + '2a')
    assert.deepEqual(t.variants, theme.variants)
  }
})
test('Каждая комбинация сцен, погоды, одежды и анимации помещается в одну тему', () => {
  for (const scene of ['sakura', 'winter'])
    for (const weather of [false, true])
      for (const hat of ['orange', 'frog', 'beanie', 'towel'])
        for (const speed of ['normal', 'slow', 'off']) {
          const { css } = makeTheme(catalog, { scene, weather, hat, speed, size: 140 })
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
