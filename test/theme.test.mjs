import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { files, theme, preview } from '../src/export.mjs'
import { states, actor, sheet, cast } from '../src/actor.mjs'

test('Экспорт и ассеты соответствуют исходникам', () => {
  for (const [path, content] of files) {
    const saved = readFileSync(new URL('../' + path, import.meta.url), 'utf8')
    assert.ok(saved === content, 'Обновите ' + path + ' командой npm run build')
  }
})

test('У каждой позы есть свой кадр и селектор', () => {
  assert.deepEqual(states, ['bath', 'idle', 'awake', 'busy', 'happy'])
  assert.match(sheet, /viewBox="0 0 900 156"/)
  for (const [index, name] of states.entries()) {
    assert.ok(sheet.includes('translate(' + index * 180 + ' 0)">' + actor(name)), name)
    assert.ok(files.has('assets/' + name + '.svg'))
    const position = index * 25 + '%'
    const rule =
      index < 2
        ? 'background:var(--capy-cast) ' + position + (index === 0 ? ' 0%' : ' var(--capy-row,0%)')
        : 'background-position-x:' + position
    assert.ok(theme.css.includes(rule), name)
    assert.ok(preview.includes('data-pose="' + name + '"'), name)
  }
  assert.ok(preview.includes(theme.css))
})

test('Слои SVG ссылаются только на существующие идентификаторы', () => {
  for (const [path, svg] of [...files, ['cast.svg', cast(true)], ['static.svg', cast(false)]]) {
    if (!path.endsWith('.svg')) continue
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, path)
    for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) {
      assert.ok(ids.includes(id), path + ' → #' + id)
    }
  }
})

test('Для обычного режима и уменьшения движения встроены отдельные SVG', () => {
  const [normal, reduced] = theme.css
    .split('/* Space Capybara · onsen & Yuzu */')[1]
    .split('@media (prefers-reduced-motion:reduce)')
  for (const [css, animated] of [
    [normal, true],
    [reduced, false],
  ]) {
    const assets = [...css.matchAll(/--capy-(lake|cast):url\("data:image\/svg\+xml,([^"]+)"\)/g)]
    assert.deepEqual(
      assets.map((m) => m[1]),
      ['lake', 'cast'],
    )
    for (const [, name, source] of assets) {
      const svg = decodeURIComponent(source)
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), name)
      assert.equal(svg.includes('<animate'), animated, name)
    }
  }
  assert.ok(theme.css.length <= 100_000)
  assert.doesNotMatch(theme.css, /@import|image-set\(|url\(\s*["']?(?:https?:|file:|\/\/)/i)
})

test('Смена позы проходит через общий кадр с закрытыми глазами', () => {
  const sprite = cast(true)
  assert.match(sprite, /viewBox="0 0 900 468"/)
  for (const [index, name] of states.entries()) {
    assert.ok(sprite.includes('translate(' + 180 * index + ' 156)">'), name)
    assert.ok(sprite.includes('translate(' + 180 * index + ' 312)"><use href="#blink"'), name)
    if (name === 'bath') continue
    assert.ok(theme.css.includes('--capy-pose:yuzu-' + name), name)
    assert.ok(theme.css.includes('@keyframes yuzu-' + name + '{'), name)
  }
  assert.match(
    theme.css,
    /@media \(prefers-reduced-motion:no-preference\)[\s\S]*transition:background-position-x 0s linear 140ms/,
  )
  assert.match(cast(false), /viewBox="0 0 900 156"/)
  assert.doesNotMatch(cast(false), /href="#blink"/)
})
