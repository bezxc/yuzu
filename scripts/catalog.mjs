import { cast, single, states } from '../src/art/character/actor.mjs'
import { accessories } from '../src/art/character/accessories.mjs'
import { onsen } from '../src/art/scenes/onsen.mjs'
import { options } from '../src/theme/options.mjs'
import { palettes } from '../src/theme/palette.mjs'
import { shell, signals } from '../src/theme/interface.mjs'
import * as styles from '../src/theme/styles.mjs'

// Only serializable inputs go into the offline editor. The SVG generators stay in Node.
export const catalog = {
  palettes,
  shell,
  signals,
  styles,
  options,
  states,
  accessories,
  actors: {
    chat: cast('chat', { mandarin: false }),
    mandarin: cast('chat'),
    idle: cast('idle'),
    bath: single('bath', 'none'),
    static: cast('static'),
  },
  scenes: Object.fromEntries(
    Object.keys(options.scene).map((scene) => {
      const { landscape, effects } = onsen(scene, true)
      return [scene, { landscape, weather: effects, clear: onsen(scene, false).effects }]
    }),
  ),
}
