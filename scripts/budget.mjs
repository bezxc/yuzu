import { catalog } from './catalog.mjs'
import { chatSizes, createThemeEngine } from '../src/theme/engine.mjs'

const { compose, cssLimit } = createThemeEngine(catalog)

// Measure the actual exports, including URL encoding and both motion preferences.
export function breakdown(css) {
  const base =
    catalog.shell.length + (css.includes('@keyframes yuzu-rim') ? catalog.signals.length : 0)
  const images = [...css.matchAll(/--capy-(?:lake|cast|bath|idle):(url\("[^"]+"\))/g)].map(
    (m) => m[1].length,
  )
  if (images.length !== 2 && images.length !== 6)
    throw new Error('Unexpected number of embedded images')
  const [scene, actor, bath, idle, stillScene, stillActor] =
    images.length === 2 ? [0, 0, 0, 0, ...images] : images
  const styles = css.length - base - scene - actor - bath - idle - stillScene - stillActor
  return {
    base,
    styles,
    scene,
    actor,
    bath,
    idle,
    stillScene,
    stillActor,
    total: css.length,
    free: cssLimit - css.length,
  }
}

const choices = {
  scene: Object.keys(catalog.options.scene),
  hat: Object.keys(catalog.options.hat),
  speed: Object.keys(catalog.options.speed),
  weather: [false, true],
  accent: Object.keys(catalog.options.accent),
  size: chatSizes,
}

export function configurations(overrides = {}) {
  const fields = Object.entries({ ...choices, ...overrides })

  function* expand(config, index) {
    if (index === fields.length) {
      yield config
      return
    }
    const [key, values] = fields[index]
    for (const value of values) yield* expand({ ...config, [key]: value }, index + 1)
  }

  return expand({}, 0)
}

export function measureBudget() {
  let count = 0
  let largest
  for (const config of configurations()) {
    const { css } = compose(config).theme
    count++
    if (!largest || css.length > largest.total) largest = { config, ...breakdown(css) }
  }
  return { count, largest }
}
