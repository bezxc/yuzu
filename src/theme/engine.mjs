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
  speed: 'normal',
  accent: '#acbaff',
}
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
    return catalog.actors[variant].replace(catalog.accessories.orange, () => crown)
  }

  function compose(input) {
    const config = settings(input)
    const { scene, weather, size, speed, accent } = config
    const { base, styles, scenes } = catalog
    const sceneArt = scenes[scene][weather ? 'weather' : 'clear']
    const animated = speed !== 'off'
    const vars = (reduce) => {
      const actorArt = sprite(config, reduce ? 'static' : 'animated')
      const format = (asset) => {
        if (reduce) return encode(still(asset))
        if (speed === 'slow')
          asset = asset.replace(
            /dur="([.\d]+)s"/g,
            (_, s) => 'dur="' + Number((s * 1.65).toFixed(3)) + 's"',
          )
        return encode(asset)
      }
      const bath = reduce ? '' : `\n--capy-bath:${format(sprite(config, 'bath'))};`
      return `--capy-lake:${format(sceneArt)};
--capy-cast:${format(actorArt)};${bath}`
    }
    const images = vars(!animated)
    const reducedImages = animated ? vars(true) : null
    const css = (embedded) => `
/* Space Capybara · onsen & Yuzu */
.dark{
${images}
--capy-height:clamp(86px,20vh,204px);
--capy-size:${size === 100 ? 'clamp(49px,7.3vh,70px)' : `calc(clamp(49px,7.3vh,70px) * ${size / 100})`}
}
${
  animated
    ? `@media (prefers-reduced-motion:reduce){.dark{
${reducedImages}
}}`
    : ''
}
@media (forced-colors:none)${embedded ? '' : ' and (min-height:440px)'}{
${styles.layout}
}
${styles.ring}
${animated ? styles.motion : ''}
${embedded ? '' : styles.compact}`

    const recolor = (value) => value.replaceAll(base.accent, accent)
    const colors = Object.fromEntries(
      Object.entries(base.colors).map(([key, v]) => [key, recolor(v)]),
    )
    if (accent !== base.accent) {
      colors.messageActionHover = accent
      colors.sidebarRowSelected = accent + '30'
      colors.messageSurface = accent + '1c'
    }
    const name = 'Space Capybara · Yuzu' + (scene === 'winter' ? ' Winter' : '')
    const stylesheet = (embedded) => recolor(base.css) + '\n' + css(embedded)
    return {
      theme: { ...base, name, accent, colors, css: stylesheet(false) },
      // The Studio frame is shorter than a T3 Code window. Omit only the height cutoffs.
      previewCss: () => stylesheet(true),
    }
  }
  return { compose, settings, sprite, accessoryName, defaults, cssLimit, still }
}
