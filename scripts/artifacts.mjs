import { states, single, sheet } from '../src/art/character/actor.mjs'
import { parts, paint } from '../src/art/character/model.mjs'
import { svg } from '../src/art/svg.mjs'
import { onsen } from '../src/art/scenes/onsen.mjs'
import { cover } from '../src/art/cover.mjs'
import { createThemeEngine, cssLimit } from '../src/theme/engine.mjs'
import { presets } from '../src/theme/options.mjs'
import { catalog } from './catalog.mjs'
import { previewPage, studioPage } from './pages.mjs'

const engine = createThemeEngine(catalog)
export const files = new Map()
export const themes = new Map()
for (const { file, config } of presets) {
  const { theme } = engine.compose(config)
  if (theme.css.length > cssLimit) throw new Error(file + ' exceeds the T3 Code CSS limit')
  themes.set(file, theme)
  files.set('dist/' + file, JSON.stringify(theme, null, 2))
}

const winterScene = onsen('winter', true).complete
files.set('assets/cover.svg', cover(catalog.accessories, winterScene))
files.set('assets/onsen.svg', onsen('sakura', true).complete)
files.set('assets/onsen-winter.svg', winterScene)
files.set('assets/strip.svg', sheet)
for (const pose of states) files.set('assets/' + pose + '.svg', single(pose))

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
for (const [name, part] of Object.entries(parts)) {
  if (!bounds[name]) throw Error('Missing viewBox for ' + name)
  files.set('assets/parts/' + name + '.svg', svg(bounds[name], '<defs>' + paint + '</defs>' + part))
}

export const preview = previewPage(themes.get('space-capybara-yuzu.json').css)
files.set('dist/studio.html', studioPage(catalog))
