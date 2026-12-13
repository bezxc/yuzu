import { test } from 'node:test'
import assert from 'node:assert/strict'
import { files, themes, preview } from '../scripts/artifacts.mjs'
import { states, actor, sheet, cast, single } from '../src/art/character/actor.mjs'
import { bubble } from '../src/art/character/dreaming.mjs'
import { sleepPeriod } from '../src/art/character/frames.mjs'
import { onsen } from '../src/art/scenes/onsen.mjs'

const theme = themes.get('space-capybara-yuzu.json')

test('Each pose has a sprite cell and selector', () => {
  assert.deepEqual(states, ['bath', 'idle', 'awake', 'busy', 'happy'])
  assert.match(sheet, /viewBox="0 0 900 156"/)
  for (const [index, name] of states.entries()) {
    assert.ok(sheet.includes('translate(' + index * 180 + ' 0)">' + actor(name)), name)
    assert.ok(files.has('assets/' + name + '.svg'))
    if (index > 0) assert.ok(theme.css.includes('--capy-column:' + index), name)
    assert.ok(preview.includes('data-pose="' + name + '"'), name)
  }
  assert.ok(preview.includes(theme.css))
})

test('SVG layers reference existing IDs', () => {
  for (const [path, svg] of [
    ...files,
    ['cast.svg', cast('chat')],
    ['hats.svg', cast('chat', { mandarin: false })],
    ['sleep.svg', cast('idle')],
    ['static.svg', cast('static')],
  ]) {
    if (!path.endsWith('.svg')) continue
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, path)
    for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) {
      assert.ok(ids.includes(id), path + ' → #' + id)
    }
  }
})

test('Auto embeds one landscape and separate live and still artwork', () => {
  const assets = [...theme.css.matchAll(/--capy-([a-z-]+):url\("data:image\/svg\+xml,([^"]+)"\)/g)]
  assert.deepEqual(
    assets.map((m) => m[1]),
    ['lake', 'effects', 'cast', 'bath', 'idle', 'still-effects', 'still-cast'],
  )
  for (const [, name, source] of assets) {
    const svg = decodeURIComponent(source)
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), name)
    const animated = name !== 'lake' && !name.startsWith('still-')
    assert.equal(svg.includes('<animate'), animated, name)
  }
  assert.ok(theme.css.length <= 100_000)
  assert.doesNotMatch(theme.css, /@import|image-set\(|url\(\s*["']?(?:https?:|file:|\/\/)/i)
})

test('The effects layer preserves the standalone animation tracks and their timing', () => {
  const tracks = (svg) => svg.match(/<animate[^>]+\/>/g)
  for (const scene of ['winter', 'sakura']) {
    const { landscape } = onsen(scene, true)
    assert.doesNotMatch(landscape, /<animate/)
    for (const weather of [false, true]) {
      const layers = onsen(scene, weather)
      assert.equal(layers.landscape, landscape)
      assert.deepEqual(tracks(layers.effects), tracks(layers.complete))
      for (const svg of Object.values(layers)) {
        assert.match(svg, /viewBox="0 0 680 240"/)
        const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
        assert.equal(new Set(ids).size, ids.length)
        for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g))
          assert.ok(ids.includes(id), scene + ' → #' + id)
      }
    }
  }
})

test('The bath uses only its own animation and the chat strip omits it', () => {
  const [, encoded] = theme.css.match(/--capy-bath:url\("data:image\/svg\+xml,([^"]+)"\)/)
  const bath = decodeURIComponent(encoded).replaceAll("'", '"')
  assert.equal(bath, single('bath', 'none').replace(/\s+/g, ' ').replace(/> </g, '><'))
  assert.match(theme.css, /background-image:var\(--capy-bath\),var\(--capy-effects\)/)
  assert.doesNotMatch(bath, /id="(?:glass|specs)"/)
  assert.doesNotMatch(cast('chat'), /\b(?:bath|idle)\b/)
  assert.match(cast('static'), /viewBox="0 0 900 156"/)
})

test('Question drawers keep their own surfaces and focus replaces the busy frame', () => {
  const ui = theme.css.split('/* Yuzu artwork */')[0]
  const rules = ui.split('\n').filter((line) => line.includes('[data-slot="composer-host"]'))
  const surface = '[data-chat-composer-main-surface]'
  const frames = rules.filter((rule) => !rule.includes(surface))
  for (const rule of frames) {
    assert.match(rule, /:not\(:has\([^)]*data-composer-banner-surface="attached"/)
    assert.ok(rule.includes('[data-chat-composer-top-drawer]'))
  }
  assert.ok(rules.some((rule) => rule.includes(surface + ':focus-within::after')))
  assert.match(frames.join('\n'), /:not\(:focus-within\)::after\{animation:yuzu-rim /)
  assert.doesNotMatch(frames.join('\n'), /outline-offset|:focus-within\{outline:/)
})

test('Yuzu streaming indicators use local selectors and animate only opacity and transform', () => {
  const ui = theme.css.split('/* Yuzu artwork */')[0]
  assert.match(ui, /@media [^{]*prefers-reduced-motion:no-preference/)
  assert.match(ui, /:is\(\[data-chat-column\],\[data-chat-canvas\]\):has/)
  assert.match(ui, /yuzu-rim [\d.]+s/)
  assert.match(ui, /yuzu-spark [\d.]+s/)
  assert.doesNotMatch(ui, /:root:has|filter:|conic-gradient|@property/)
  for (const [, body] of ui.matchAll(/@keyframes yuzu-(?:rim|spark)\{(.+?)\}\}/g)) {
    const properties = [...body.matchAll(/([a-z-]+):/g)].map((m) => m[1])
    assert.ok(properties.length > 0)
    assert.ok(properties.every((prop) => ['opacity', 'transform'].includes(prop)))
  }
})

test('All Yuzu presets have matching light and dark color roles', () => {
  assert.deepEqual(
    [...themes.values()].map((theme) => theme.name),
    ['Yuzu · Sakura', 'Yuzu · Winter', 'Yuzu · Winter Beanie'],
  )
  for (const preset of themes.values()) {
    assert.equal(preset.version, 1)
    assert.equal(preset.appearance, 'dark')
    assert.equal(preset.canvas, preset.colors.canvas)
    assert.equal(preset.accent, preset.colors.accent)
    assert.deepEqual(Object.keys(preset.colors).sort(), Object.keys(preset.variants.light).sort())
    for (const colors of [preset.colors, preset.variants.light]) {
      for (const value of Object.values(colors))
        assert.match(value, /^#[0-9a-f]{6}([0-9a-f]{2})?$/i)
      assert.ok(colors.terminalCursor && colors.sidebarRowSelected && colors.messageActionHover)
    }
    assert.doesNotMatch(preset.css, /https?:\/\/github\.com|Copyright/)
  }
})

test('Pose transitions share a closed-eye frame', () => {
  const idle = cast('idle')
  const chat = cast('chat')
  for (const sprite of [idle, chat]) {
    assert.match(sprite, /viewBox="0 0 180 468" preserveAspectRatio="xMinYMin meet"/)
    assert.equal(sprite.match(/translate\(90 452\)/g)?.length, 1)
    assert.equal(sprite.match(/translate\(90 296\)/g)?.length, 1)
  }
  const blink = (sprite) => sprite.slice(sprite.indexOf('translate(90 452)'))
  assert.equal(blink(chat), blink(idle))
  assert.doesNotMatch(idle, /<style>|id="(?:specs|glass|eye|work|open|grin|tilt)"/)
  assert.match(idle, /id="breath"/)
  assert.match(idle, /rotate\(-4\)/)
  assert.match(theme.css, /background-image:var\(--capy-active\)/)
  for (const name of states) {
    if (name === 'bath') continue
    assert.ok(theme.css.includes('--capy-pose:yuzu-' + name), name)
    const keyframes = theme.css.split('@keyframes yuzu-' + name + '{')[1].split('\n}')[0]
    assert.match(keyframes, /17%,50%\{--capy-row:50%\}/)
    assert.match(keyframes, /32%\{--capy-row:100%/)
  }
  assert.match(
    theme.css,
    /@media \(prefers-reduced-motion:no-preference\)[\s\S]*transition:background-size 0s linear 140ms,background-image 0s linear 140ms/,
  )
  assert.match(cast('static'), /viewBox="0 0 900 156"/)
  assert.doesNotMatch(cast('static'), /<style>|id="half"/)
})

function checkGesture(main, period) {
  const animation = /<animate[^>]*values="([^"]+)" dur="([.\d]+)s"[^>]*keyTimes="([^"]+)"[^>]*>/g
  const tracks = [...main.matchAll(animation)].filter(
    ([tag, , duration]) => Number(duration) === period && !tag.includes('calcMode="discrete"'),
  )
  assert.ok(tracks.length > 0)
  let start = period
  let end = 0
  for (const [tag, values, , keys] of tracks) {
    const poses = values.split(';')
    const times = keys.split(';').map((key) => period * Number(key))
    assert.equal(poses[0], poses[1], tag)
    assert.ok(poses.some((pose) => pose !== poses[0]), tag)
    assert.equal(poses.at(-2), poses[0], tag)
    assert.equal(poses.at(-1), poses[0], tag)
    assert.ok(times[1] > 0.42 && times.at(-2) < 12, tag)
    start = Math.min(start, times[1])
    end = Math.max(end, times.at(-2))
  }
  return { start, end }
}

test('Dreaming follows the yawn in the live sleep row and ends before Auto rests', () => {
  const idle = cast('idle')
  const main = idle.slice(idle.indexOf('</defs>'), idle.indexOf('translate(90 296)'))
  assert.ok(main.includes(bubble))
  const yawn = checkGesture(main.replace(bubble, ''), sleepPeriod)
  const dream = checkGesture(bubble, sleepPeriod)
  assert.ok(dream.start > yawn.end)
  for (const other of [idle.replace(main, ''), cast('chat'), cast('static'), single('bath')])
    assert.ok(!other.includes(`dur="${sleepPeriod}s"`))
})

test('Only the live typing pose with a mandarin plays Oops!', () => {
  const chat = cast('chat')
  const typing = chat.slice(chat.indexOf('<g class="awake"'), chat.indexOf('<g class="busy"'))
  checkGesture(typing, 27.9)
  assert.equal(typing.match(/href="#fruit"/g)?.length, 1)
  for (const other of [
    chat.replace(typing, ''),
    cast('chat', { mandarin: false }),
    cast('idle'),
    cast('static'),
    single('bath'),
  ]) {
    assert.doesNotMatch(other, /dur="27\.9s"/)
  }
})

test('Focus only interrupts typing in the working pose, between taps', () => {
  const chat = cast('chat')
  const work = chat.slice(chat.indexOf('<g class="busy"'), chat.indexOf('<g class="happy"'))
  checkGesture(work, 27.72)
  for (const other of [chat.replace(work, ''), cast('idle'), cast('static'), single('bath')])
    assert.doesNotMatch(other, /dur="27\.72s"/)

  const display = /attributeName="display" values="([^"]+)" dur="([.\d]+)s"[^>]*keyTimes="([^"]+)"/g
  const switches = [...work.matchAll(display)]
  assert.deepEqual(
    switches.map((m) => m[1]),
    ['inline;none;inline;inline', 'none;inline;none;none'],
  )
  const [, , period, keys] = switches[0]
  assert.equal(switches[1][2], period)
  assert.equal(switches[1][3], keys)

  const taps = [...work.matchAll(/<animateTransform[^>]+\/><use href="#paw-shape" x="[^"]+"\/>/g)]
  assert.equal(taps.length, 2)
  for (const [tap] of taps) {
    const duration = Number(tap.match(/dur="([.\d]+)s"/)[1])
    const advance = Number(tap.match(/begin="-([.\d]+)s"/)?.[1] ?? 0)
    const rest = Number(tap.match(/keyTimes="([^"]+)"/)[1].split(';').at(-2))
    assert.equal(Number(period), 14 * duration)
    for (const time of keys.split(';').slice(1, -1)) {
      const phase = ((time * period + advance) / duration) % 1
      assert.ok(phase > rest, tap)
    }
  }
})

test('The onsen applies opacity once and preserves the still steam and ripples', () => {
  const winter = files.get('assets/onsen-winter.svg')
  assert.equal(winter.match(/stroke-opacity="\.83"/g).length, 2)
  for (const scene of [winter, files.get('assets/onsen.svg')]) {
    const steam = scene.match(/<use href="#mist" opacity="\.29">[\s\S]*?<\/use>/g)
    assert.equal(steam.length, 4)
    for (const plume of steam) assert.match(plume, /values="0;\.29;\.2436;0"/)
    assert.match(scene, /<use href="#wave" opacity="\.55">[\s\S]*?values="0;\.385;0"/)
  }
})

test('Animation values and key times stay in sync', () => {
  for (const svg of [
    cast('chat'),
    cast('idle'),
    single('bath'),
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

test('Animated SVG selects one pose at every Studio size', () => {
  const sprite = cast('chat')
  const rules = [
    ...sprite.matchAll(
      /min-aspect-ratio:(\d+)\/100\) and \(max-aspect-ratio:(\d+)\/100\)\{\.(\w+)\{display:inline\}/g,
    ),
  ]
  const [, start, step] = theme.css.match(
    /background-size:calc\((\d+)% \+ var\(--capy-column\) \* (\d+)%\) 300%/,
  )
  assert.equal(rules.length, states.length - 2)
  for (const [index, name] of states.entries()) {
    if (name === 'bath' || name === 'idle') continue
    assert.ok(sprite.includes(`<g class="${name}" display="none">`))
    const width = Number(start) + index * Number(step)
    // Include small chat sizes and Studio close-ups with whole-pixel rounding.
    for (let size = 36; size <= 460; size++) {
      const ratio = (100 * Math.round((size * width) / 100)) / Math.round((size * 3 * 156) / 180)
      const selected = rules.filter(([, min, max]) => ratio >= +min && ratio <= +max)
      assert.deepEqual(
        selected.map((m) => m[3]),
        [name],
        name + ' at ' + size,
      )
    }
  }
})
