export const still = (s) => s.replace(/<animate[^>]+\/>/g, '')
const encode = (s) =>
  'url("data:image/svg+xml,' +
  s
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .replaceAll('"', "'")
    .replace(/[%#<>()]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()) +
  '")'

export const defaults = {
  scene: 'sakura',
  weather: true,
  hat: 'orange',
  size: 100,
  speed: 'auto',
  accent: '#efce85',
}
export const chatSize = (size) =>
  size === 100 ? 'clamp(49px,7.3vh,70px)' : `calc(clamp(49px,7.3vh,70px) * ${size / 100})`
export const cssLimit = 100_000
export const chatSizes = Array.from({ length: 14 }, (_, i) => 75 + i * 5)

// This module runs unchanged in Node and in the standalone editor.
export function createThemeEngine(catalog) {
  function settings(input = {}) {
    const valid = { ...defaults }
    for (const [key, choices] of Object.entries(catalog.options)) {
      if (typeof input?.[key] === 'string' && Object.hasOwn(choices, input[key]))
        valid[key] = input[key]
    }
    if (typeof input?.weather === 'boolean') valid.weather = input.weather
    if (chatSizes.includes(input?.size)) valid.size = input.size
    return valid
  }

  const accessoryName = (hat, scene) => (hat === 'orange' && scene === 'winter' ? 'frosted' : hat)
  function sprite(config, variant) {
    const crown = catalog.accessories[accessoryName(config.hat, config.scene)]
    const pose = variant === 'chat' && config.hat === 'orange' ? 'mandarin' : variant
    return catalog.actors[pose].replace(catalog.accessories.orange, () => crown)
  }

  // The slider and color picker never change the art. Retain one selection
  // so Studio doesn't re-encode every SVG on each input event.
  let lastArt
  function artwork(config) {
    const { scene, weather, hat, speed } = config
    const key = [scene, weather, hat, speed].join('/')
    if (lastArt?.key === key) return lastArt
    const { scenes } = catalog
    const effects = scenes[scene][weather ? 'weather' : 'clear']
    const animated = speed !== 'off'
    const vars = (reduce) => {
      const actorArt = sprite(config, reduce ? 'static' : 'chat')
      const format = (asset) => {
        if (reduce) return encode(still(asset))
        if (speed === 'slow')
          asset = asset.replace(
            /dur="([.\d]+)s"/g,
            (_, s) => 'dur="' + Number((s * 1.65).toFixed(3)) + 's"',
          )
        return encode(asset)
      }
      const images = { effects, cast: actorArt }
      if (!reduce) {
        images.bath = sprite(config, 'bath')
        images.idle = sprite(config, 'idle')
      }
      return Object.entries(images)
        .map(([name, asset]) => `--capy-${reduce ? 'still-' : ''}${name}:${format(asset)};`)
        .join('\n')
    }
    const images = [
      `--capy-lake:${encode(scenes[scene].landscape)};`,
      animated ? vars(false) : '',
      vars(true),
    ].join('\n')
    lastArt = { key, images }
    return lastArt
  }

  function compose(input) {
    const config = settings(input)
    const { scene, size, speed, accent } = config
    const { palettes, styles } = catalog
    const { images } = artwork(config)
    const animated = speed !== 'off'
    const css = (embedded) => `
/* Yuzu artwork */
.dark{
${images}
--capy-height:clamp(86px,20vh,204px);
--capy-size:${chatSize(size)}
}
@media (forced-colors:none)${embedded ? '' : ' and (min-height:440px)'}{
${styles.layout}
}
${animated ? styles.motion : ''}
${speed === 'auto' ? styles.rest : ''}
${embedded ? '' : styles.compact}`

    const colors = Object.fromEntries(
      Object.entries(palettes.dark).map(([role, value]) => [
        role,
        value.replace(palettes.dark.accent, accent),
      ]),
    )
    const winter = config.hat === 'beanie' ? 'Winter Beanie' : 'Winter'
    const name = 'Yuzu · ' + (scene === 'winter' ? winter : 'Sakura')
    const ui =
      catalog.shell.replace(palettes.dark.accent, accent) + (animated ? catalog.signals : '')
    const stylesheet = (embedded) => ui + css(embedded)
    return {
      theme: {
        version: 1,
        name,
        appearance: 'dark',
        canvas: colors.canvas,
        accent,
        colors,
        variants: { light: palettes.light },
        css: stylesheet(false),
      },
      // The Studio frame is shorter than a T3 Code window. Omit only the height cutoffs.
      previewCss: () => stylesheet(true),
    }
  }
  return { compose, settings, sprite, accessoryName, defaults, cssLimit, still, chatSize }
}
