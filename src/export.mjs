import fs from 'node:fs'
import { states, single, sheet, cast } from './actor.mjs'
import { svg } from './common.mjs'
import { lake, onsen } from './onsen.mjs'
import { parts, paint } from './model.mjs'
import { makeTheme, still } from './theme.mjs'
import * as selectors from './selectors.mjs'
import { cover } from './cover.mjs'
import { accessories } from './accessories.mjs'

const read = (name) => fs.readFileSync(new URL(name, import.meta.url), 'utf8')
const base = JSON.parse(read('base.json'))
base.css = '/* ' + read('LICENSE-Base.txt') + '*/\n' + base.css
export const catalog = {
  base,
  selectors,
  accessories,
  actors: { animated: cast(true), static: cast(false) },
  scenes: Object.fromEntries(
    ['sakura', 'winter'].map((scene) => [
      scene,
      { weather: onsen(scene, true), clear: onsen(scene, false) },
    ]),
  ),
}
export const theme = makeTheme(catalog)
export const winterTheme = makeTheme(catalog, { scene: 'winter' })
const beanieTheme = {
  ...makeTheme(catalog, { scene: 'winter', hat: 'beanie' }),
  name: 'Space Capybara · Yuzu Winter · Beanie',
}
if (Math.max(theme.css.length, winterTheme.css.length, beanieTheme.css.length) > 100_000)
  throw Error('T3 Code CSS exceeds 100,000 characters')
const bounds = {
  body: '-75 -65 150 75',
  head: '-65 -102 130 102',
  ear: '-20 -21 40 38',
  muzzle: '-38 -60 65 56',
  orange: '-25 -45 49 50',
  paw: '-17 -16 34 32',
  eye: '-12 -12 24 24',
  glasses: '-60 -74 118 46',
}
export const files = new Map([
  ['dist/space-capybara-yuzu.json', JSON.stringify(theme, null, 2)],
  ['dist/space-capybara-yuzu-winter.json', JSON.stringify(winterTheme, null, 2)],
  ['dist/space-capybara-yuzu-beanie.json', JSON.stringify(beanieTheme, null, 2)],
  ['assets/cover.svg', cover(catalog)],
  ['assets/onsen-winter.svg', catalog.scenes.winter.weather],
  ['assets/strip.svg', sheet],
  ['assets/onsen.svg', lake],
])
for (const pose of states) files.set('assets/' + pose + '.svg', single(pose))
for (const [name, part] of Object.entries(parts)) {
  if (!bounds[name]) throw Error('Missing viewBox for ' + name)
  files.set('assets/parts/' + name + '.svg', svg(bounds[name], '<defs>' + paint + '</defs>' + part))
}

export const preview = read('preview.html').replace('/* YUZU_THEME */', () => theme.css)

// Studio opens from file://. Inline the very same composer used above and
// escape '<' so the preview's nested scripts cannot end the outer module.
const icon = (part, bounds) =>
  'data:image/svg+xml,' + encodeURIComponent(still(svg(bounds, '<defs>' + paint + '</defs>' + part)))
const icons = Object.fromEntries(
  Object.entries(accessories).map(([name, part]) => [name, icon(part, '-40 -44 80 54')]),
)
icons.logo = icon(accessories.orange, '-24 -43 48 48')
const mockup = read('preview.html')
  .replace('<style>', '<style id="theme">')
  .replace('</head>', () => '<style>' + read('stage.css') + '</style></head>')
const inlineData = (data) => JSON.stringify(data).replaceAll('<', '\\u003c')
export const studio = read('studio.html')
  .replace('/* STUDIO_CSS */', () => read('studio.css'))
  .replace('/* THEME_MODULE */', () => read('theme.mjs'))
  .replace(
    '/* STUDIO_DATA */',
    () => `const catalog=${inlineData({ ...catalog, icons })}\nconst mockup=${inlineData(mockup)}`,
  )
  .replace('/* STUDIO_MODULE */', () => read('studio.mjs'))

files.set('dist/studio.html', studio)
