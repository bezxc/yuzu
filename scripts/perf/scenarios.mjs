import { catalog } from '../catalog.mjs'
import { createThemeEngine } from '../../src/theme/engine.mjs'

const config = { scene: 'winter', hat: 'beanie' }
const { compose } = createThemeEngine(catalog)
const current = compose(config).theme.css
const freezeRim =
  'html.dark:has(.chat-markdown[data-streaming]) [data-slot="composer-host"]::after{animation:none!important}'
const freezeCaret =
  'html.dark .chat-markdown[data-streaming]>:last-child::after{animation:none!important}'

export function scenarios(pose, options = {}) {
  const full = { css: current, rim: true, caret: true }
  const frozen = { css: current + freezeRim + freezeCaret, rim: false, caret: false }
  if (options.spaceBlack) {
    // Drop both the upstream stylesheet and Yuzu's overrides for its rim.
    const minimal = createThemeEngine({
      ...catalog,
      base: { ...catalog.base, css: '' },
      styles: { ...catalog.styles, ring: '' },
    })
    const yuzuOnly = { css: minimal.compose(config).theme.css, rim: false, caret: false }
    return pose === 'busy' ? { full, frozen, yuzuOnly } : { full, yuzuOnly }
  }
  if (options.layers) {
    const hide = (part) => ({ ...full, css: current + `html.dark{--capy-${part}:none!important}` })
    const noActor = hide(pose === 'bath' ? 'bath' : 'cast')
    if (pose === 'bath') return { full, noActor, noScene: hide('lake') }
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
    base: { ...full, css: catalog.base.css },
    off: { ...full, css: compose({ ...config, speed: 'off' }).theme.css },
    current: full,
  }
}

// Serialized into the isolated benchmark page. Leave the actual preview and Studio alone.
export function startPreview(css, pose) {
  document.querySelector('#theme').textContent = css
  show(pose)
  if (pose !== 'busy') return
  const line = document.querySelector('.chat-markdown')
  const response = document.createElement('span')
  line.replaceChildren(response)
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
  const names = document.getAnimations().map((a) => a.animationName)
  const streaming = document.querySelector('.chat-markdown[data-streaming]')
  const host = document.querySelector('h1') || document.querySelector('form')
  const bath = host.matches('h1')
  const hasArt = (pseudo) => {
    const style = getComputedStyle(host, pseudo)
    return style.content !== 'none' && style.backgroundImage !== 'none'
  }
  return {
    visible: document.visibilityState === 'visible',
    actor: hasArt(bath ? '::after' : '::before'),
    scene: bath && hasArt('::before'),
    rim: names.includes('ts-rim'),
    caret: names.includes('ts-caret'),
    steps: streaming ? window.streamSteps() : 0,
  }
}

export function validatePreview(pose, name, scenario, status) {
  if (!status?.visible) throw Error('Preview did not start')
  if (pose === 'busy') {
    if (!status.steps) throw Error('The streaming simulation stalled')
    if (
      scenario.rim !== undefined &&
      (status.rim !== scenario.rim || status.caret !== scenario.caret)
    )
      throw Error('Unexpected streaming effects for ' + name + ': ' + JSON.stringify(status))
  }
  if (name === 'previous' || name === 'base') return
  if (
    status.actor !== (name !== 'noActor') ||
    status.scene !== (pose === 'bath' && name !== 'noScene')
  )
    throw Error('Unexpected artwork for ' + name + ': ' + JSON.stringify(status))
}
