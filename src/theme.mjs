export const still = (s) => s.replace(/<animate[^>]+\/>/g, '')
const encode = (s) =>
  'url("data:image/svg+xml,' +
  s
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .replaceAll('"', "'")
    .replace(/[%#<>()]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()) +
  '")'
// Separate names restart the same blink on every change of destination.
// An unregistered property switches rows discretely. The horizontal step
// lands at 140 ms, inside the shared closed-eye frame (103–172 ms).
const arrivals = { idle: [-3, 1.01], awake: [2, 1.06], busy: [-2, 1.04], happy: [5, 1.09] }
const nods = Object.entries(arrivals)
  .map(
    ([pose, [tilt, lift]]) => `
@keyframes yuzu-${pose}{
  0%,100%{--capy-row:0%;transform:none}
  17%,50%{--capy-row:50%}
  32%{--capy-row:100%;transform:scale(1.045,.89)}
  62%{--capy-row:0%;transform:rotate(${tilt}deg) scale(.98,${lift})}
}`,
  )
  .join('')
// Shared by the Node build and the offline Studio module.
export const defaults = {
  scene: 'sakura',
  weather: true,
  hat: 'orange',
  size: 100,
  speed: 'normal',
  accent: '#acbaff',
}
export const accents = ['#acbaff', '#f8ae91', '#f1a8cd', '#99dbc3', '#8acff6', '#efce85']
export function settings(input = {}) {
  const valid = { ...defaults }
  const choices = {
    scene: ['sakura', 'winter'],
    hat: ['orange', 'beanie', 'frog', 'towel'],
    speed: ['normal', 'slow', 'off'],
    accent: accents,
    weather: [true, false],
  }
  for (const [key, values] of Object.entries(choices))
    if (values.includes(input?.[key])) valid[key] = input[key]
  if (Number.isInteger(input?.size) && input.size % 5 === 0 && input.size >= 75 && input.size <= 140)
    valid.size = input.size
  return valid
}

export const accessoryName = (hat, scene) => (hat === 'orange' && scene === 'winter' ? 'frosted' : hat)
export function sprite(catalog, config, reduce) {
  const crown = catalog.accessories[accessoryName(config.hat, config.scene)]
  return catalog.actors[reduce ? 'static' : 'animated'].replace(catalog.accessories.orange, () => crown)
}
export function makeTheme(catalog, input) {
  const { scene, weather, hat, size, speed, accent } = settings(input)
  const {
    base,
    selectors: { head, stack, form, busy },
    scenes,
  } = catalog
  const sceneArt = scenes[scene][weather ? 'weather' : 'clear']
  const animated = speed !== 'off'
  const vars = (reduce) => {
    const actorArt = sprite(catalog, { hat, scene }, reduce)
    const format = (asset) => {
      if (reduce) return encode(still(asset))
      if (speed === 'slow')
        asset = asset.replace(
          /dur="([.\d]+)s"/g,
          (_, s) => 'dur="' + Number((s * 1.65).toFixed(3)) + 's"',
        )
      return encode(asset)
    }
    return `--capy-lake:${format(sceneArt)};
--capy-cast:${format(actorArt)};
--capy-rows:${reduce ? '100' : '300'}%;`
  }
  const css = `
/* Space Capybara · onsen & Yuzu */
.dark{
${vars(!animated)}
--capy-height:clamp(86px,20vh,204px);
--capy-size:${size === 100 ? 'clamp(49px,7.3vh,70px)' : `calc(clamp(49px,7.3vh,70px) * ${size / 100})`}
}
${
  animated
    ? `@media (prefers-reduced-motion:reduce){.dark{
${vars(true)}
}}`
    : ''
}
@media (forced-colors:none) and (min-height:440px){
.dark ${head}{position:relative}
.dark ${head}::before,.dark ${head}::after{
  content:""!important;display:block;position:absolute;inset:auto 0 100%;margin:auto;pointer-events:none;user-select:none
}
.dark ${head}::before{
  width:100%;height:var(--capy-height);background:var(--capy-lake) center bottom / contain no-repeat
}
.dark ${head}::after{
  width:min(26.47%,calc(var(--capy-height) * .75));aspect-ratio:180/156;transform:translateY(-31.4%);
  background:var(--capy-cast) 0% 0% / 500% var(--capy-rows) no-repeat
}
.dark ${stack}:not(:has(h1,[data-chat-composer-top-drawer],[data-composer-banner-stack],[data-composer-shoulder-tab],[data-thread-queue],[data-chat-composer-dictation-pill],[data-chat-composer-mobile-collapsed="true"],[data-chat-composer-collapsed-controls],[data-composer-command-drawer])) {
  --capy-show:"";padding-top:calc(var(--capy-size) * .79)
}
.dark ${stack} ${form}{position:relative}
.dark ${stack} ${form}::before{
  content:var(--capy-show,none);position:absolute;bottom:calc(100% - var(--capy-size) * .0889);right:5%;z-index:12;
  width:var(--capy-size);aspect-ratio:180/156;pointer-events:none;user-select:none;
  background:var(--capy-cast) 25% var(--capy-row,0%) / 500% var(--capy-rows) no-repeat;
  --capy-pose:yuzu-idle;transform-origin:50% 91%
}
.dark ${stack} ${form}:hover::before{background-position-x:100%;--capy-pose:yuzu-happy}
.dark ${stack} ${form}:has(.composer-tiptap p:not(:empty)):not(:has(.composer-tiptap .is-editor-empty,.composer-tiptap p:only-child > br:only-child))::before{background-position-x:50%;--capy-pose:yuzu-awake}
.dark ${busy} ${stack} ${form}::before{background-position-x:75%!important;--capy-pose:yuzu-busy!important}
}
${
  animated
    ? `@media (prefers-reduced-motion:no-preference){
${nods}
@keyframes yuzu-dawn{from{opacity:0;translate:0 6px}}
@keyframes yuzu-rise{from{opacity:0;scale:.88 .78}70%{scale:1.02 1.03}}
.dark ${head}::before{animation:yuzu-dawn .65s ease-out}
.dark ${head}::after{transform-origin:50% 65%;animation:yuzu-rise .55s ease-out}
.dark ${stack} ${form}::before{
  transition:background-position-x 0s linear 140ms;
  animation:yuzu-rise .32s ease-out,var(--capy-pose) 420ms ease-in-out
}
}`
    : ''
}
@media(max-height:750px){.dark{--capy-height:clamp(55px,calc(42vh - 165px),150px)}}
@media(max-height:555px){.dark ${head}::before,.dark ${head}::after{content:none!important}}
`

  const recolor = (value) => value.replaceAll(base.accent, accent)
  const colors = Object.fromEntries(Object.entries(base.colors).map(([key, v]) => [key, recolor(v)]))
  if (accent !== base.accent) {
    colors.messageActionHover = accent
    colors.sidebarRowSelected = accent + '30'
    colors.messageSurface = accent + '1c'
  }
  const name = 'Space Capybara · Yuzu' + (scene === 'winter' ? ' Winter' : '')
  return { ...base, name, accent, colors, css: recolor(base.css) + '\n' + css }
}
