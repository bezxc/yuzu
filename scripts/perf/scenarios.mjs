import { catalog } from '../catalog.mjs'
import { createThemeEngine } from '../../src/theme/engine.mjs'

const config = { scene: 'winter', hat: 'beanie', speed: 'normal' }
const { compose } = createThemeEngine(catalog)
const current = compose(config).theme.css
const freezeRim = 'html.dark [data-slot="composer-host"]::after{animation:none!important}'
const freezeCaret =
  'html.dark .chat-markdown[data-streaming]>:last-child::after{animation:none!important}'

export function scenarios(pose, options = {}) {
  const full = { css: current, rim: true, caret: true }
  const frozen = { css: current + freezeRim + freezeCaret, rim: false, caret: false }
  if (options.rest) {
    return {
      interface: { css: catalog.shell, rim: false, caret: false },
      normal: full,
      auto: {
        css: compose({ ...config, speed: 'auto' }).theme.css,
        rim: false,
        caret: false,
        rest: true,
      },
    }
  }
  if (options.compareInterface) {
    const minimal = createThemeEngine({ ...catalog, shell: '', signals: '' })
    const artOnly = { css: minimal.compose(config).theme.css, rim: false, caret: false }
    return pose === 'busy' ? { full, frozen, artOnly } : { full, artOnly }
  }
  if (options.layers) {
    const hide = (...parts) => ({
      ...full,
      css: current + `html.dark{${parts.map((part) => `--capy-${part}:none!important`).join(';')}}`,
    })
    const noActor = hide(pose === 'busy' ? 'cast' : pose)
    if (pose === 'bath')
      return {
        full,
        noActor,
        noScene: hide('lake', 'effects'),
        noLandscape: hide('lake'),
        noEffects: hide('effects'),
      }
    if (pose === 'idle') return { full, noActor }
    return {
      full,
      noActor,
      frozen,
      staticRim: { ...full, css: current + freezeRim, rim: false },
      staticCaret: { ...full, css: current + freezeCaret, caret: false },
    }
  }
  if (options.previous !== undefined) return { previous: { css: options.previous }, current: full }
  return {
    interface: { ...full, css: catalog.shell + catalog.signals },
    off: { css: compose({ ...config, speed: 'off' }).theme.css, rim: false, caret: false },
    current: full,
  }
}

// Serialized into the isolated benchmark page. Leave the actual preview and Studio alone.
export function startPreview(css, pose) {
  document.querySelector('#theme').textContent = css
  show(pose)
  if (pose !== 'busy') return
  const response = document.querySelector('.chat-markdown > span')
  const text =
    'Checking the animation frames and reviewing the latest changes to the winter scene. '
  let step = 0
  setInterval(() => {
    response.textContent = text.slice(0, 1 + ((step * 3) % text.length))
    step++
  }, 80)
  window.streamSteps = () => step
}

export function previewStatus() {
  const names = document
    .getAnimations()
    .filter((a) => a.playState === 'running')
    .map((a) => a.animationName)
  const streaming = document.querySelector('.chat-markdown[data-streaming]')
  const host = document.querySelector('h1') || document.querySelector('form')
  const bath = host.matches('h1')
  const images = (pseudo) => {
    const style = getComputedStyle(host, pseudo)
    if (style.content === 'none') return []
    // Encoded SVG URLs contain commas. Match complete images, including hidden slots.
    return style.backgroundImage.match(/url\("[^"]*"\)|none/g) ?? []
  }
  const front = images(bath ? '::after' : '::before')
  const back = bath ? images('::before') : []
  const visible = (image) => Boolean(image && image !== 'none')
  return {
    visible: document.visibilityState === 'visible',
    actor: visible(front[0]),
    running: names.some((name) => name?.startsWith('yuzu-')),
    animated: [...front, ...back].some((image) => image.includes('%3Canimate')),
    scene: visible(back.at(-1)),
    effects: visible(front[1] ?? (back.length > 1 ? back[0] : null)),
    rim: names.includes('yuzu-rim'),
    caret: names.includes('yuzu-spark'),
    steps: streaming ? window.streamSteps() : 0,
  }
}

export function validatePreview(pose, name, scenario, status) {
  if (!status?.visible) throw Error('Preview did not start')
  if (scenario.rest && (status.animated || status.running)) throw Error('Auto did not settle')
  if (pose === 'busy') {
    if (!status.steps) throw Error('The streaming simulation stalled')
    if (
      scenario.rim !== undefined &&
      (status.rim !== scenario.rim || status.caret !== scenario.caret)
    )
      throw Error('Unexpected streaming effects for ' + name + ': ' + JSON.stringify(status))
  }
  if (name === 'previous' || name === 'interface') return
  if (
    status.actor !== (name !== 'noActor') ||
    status.scene !== (pose === 'bath' && name !== 'noScene' && name !== 'noLandscape') ||
    (pose === 'bath' && status.effects !== (name !== 'noScene' && name !== 'noEffects'))
  )
    throw Error('Unexpected artwork for ' + name + ': ' + JSON.stringify(status))
}
