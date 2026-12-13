import { readFileSync } from 'node:fs'
import { cast, single, states } from '../src/art/character/actor.mjs'
import { accessories } from '../src/art/character/accessories.mjs'
import { onsen } from '../src/art/scenes/onsen.mjs'
import { options } from '../src/theme/options.mjs'
import * as styles from '../src/theme/styles.mjs'

const readBase = (file) =>
  readFileSync(new URL('../src/theme/base/' + file, import.meta.url), 'utf8')
const base = JSON.parse(readBase('base.json'))
base.css = '/* ' + readBase('LICENSE-Base.txt') + '*/\n' + base.css

// Only serializable inputs go into the offline editor. The SVG generators stay in Node.
export const catalog = {
  base,
  styles,
  options,
  states,
  accessories,
  actors: { animated: cast(true), bath: single('bath'), static: cast(false) },
  scenes: Object.fromEntries(
    Object.keys(options.scene).map((scene) => [
      scene,
      { weather: onsen(scene, true), clear: onsen(scene, false) },
    ]),
  ),
}
