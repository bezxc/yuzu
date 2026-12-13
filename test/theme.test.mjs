import { test } from 'node:test'
import assert from 'node:assert/strict'
import { files, themes, preview } from '../scripts/artifacts.mjs'
import { states, actor, sheet, cast } from '../src/art/character/actor.mjs'
import { use } from '../src/art/svg.mjs'

const theme = themes.get('space-capybara-yuzu.json')

test('Each pose has a sprite cell and selector', () => {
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

test('SVG layers reference existing IDs', () => {
  for (const [path, svg] of [...files, ['cast.svg', cast(true)], ['static.svg', cast(false)]]) {
    if (!path.endsWith('.svg')) continue
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, path)
    for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) {
      assert.ok(ids.includes(id), path + ' → #' + id)
    }
  }
})

test('Normal and reduced motion use separate embedded SVGs', () => {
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

test('Pose transitions share a closed-eye frame', () => {
  const sprite = cast(true)
  assert.match(sprite, /viewBox="0 0 900 468"/)
  for (const [index, name] of states.entries()) {
    assert.ok(sprite.includes('translate(' + 180 * index + ' 156)">'), name)
    assert.ok(sprite.includes(use('blink', 180 * index, 312)), name)
    if (name === 'bath') continue
    assert.ok(theme.css.includes('--capy-pose:yuzu-' + name), name)
    const keyframes = theme.css.split('@keyframes yuzu-' + name + '{')[1].split('\n}')[0]
    assert.match(keyframes, /17%,50%\{--capy-row:50%\}/)
    assert.match(keyframes, /32%\{--capy-row:100%/)
  }
  assert.match(
    theme.css,
    /@media \(prefers-reduced-motion:no-preference\)[\s\S]*transition:background-position-x 0s linear 140ms/,
  )
  assert.match(cast(false), /viewBox="0 0 900 156"/)
  assert.doesNotMatch(cast(false), /href="#blink"/)
})

test('Animation values and key times stay in sync', () => {
  for (const svg of [
    cast(true),
    files.get('assets/onsen.svg'),
    files.get('assets/onsen-winter.svg'),
  ]) {
    for (const [tag, values, keys] of svg.matchAll(
      /<animate[^>]*values="([^"]+)"[^>]*keyTimes="([^"]+)"[^>]*>/g,
    )) {
      const times = keys.split(';').map(Number)
      assert.equal(times.length, values.split(';').length, tag)
      assert.equal(times[0], 0, tag)
      assert.equal(times.at(-1), 1, tag)
      assert.ok(
        times.slice(1).every((time, i) => time > times[i]),
        tag,
      )
    }
  }
})
