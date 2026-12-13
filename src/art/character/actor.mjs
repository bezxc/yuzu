import { motion as move, pulse, svg, use } from '../svg.mjs'
import { artDefs, openEyeDefs, closedEyeDefs, sniff } from './model.mjs'
import { bubble } from './dreaming.mjs'
import * as focus from './focus.mjs'
import * as oops from './oops.mjs'
import * as yawn from './yawn.mjs'
import { states, activeStates, poseStyles, tiltPeriod } from './frames.mjs'

export { states }

const swing = (angle, time, delay, x, y) =>
  move(
    'rotate',
    [0, 0, angle, (-angle * 3) / 10, 0, 0].map((a) => a + ' ' + x + ' ' + y).join(';'),
    time,
    delay,
    '0;.63;.68;.74;.80;1',
  )
const blink = move(
  'scale',
  '1 1;1 1;1 .09;1 1;1 1;1 .12;1 1;1 1',
  6.8,
  1,
  '0;.58;.598;.62;.66;.676;.695;1',
)
const awakeEyes = `<g transform="translate(0 -52)"><g>${blink}<g>${move('translate', '0 0;0 0;-2 1;-2 1;1 0;1 0;0 0', 8, 1.9, '0;.29;.33;.61;.67;.91;1')}${use('eye', -36)}${use('eye', 27)}</g></g></g>`
const napEyes = `<path fill="none" stroke="#43262a" stroke-width="4" d="M-44-53q8 8 16 0M18-53q9 8 18 0"/>`
const laugh = `<path fill="none" stroke="#43262a" stroke-width="4" d="M-44-50q8-11 16 0M18-50q9-11 18 0"/>`
const steamHeart = `<path fill="#ff91a2" d="M0 9C-24-4-7-18 0-7C8-18 22-4 0 9"/>`
const kiss = `<g transform="translate(63 -98)"><g opacity=".86">${move('translate', '0 8;0 0;4 -7;7 -13', 2.45)}${pulse('0;1;1;0', 2.45)}${steamHeart}</g></g>`
const earShape = use('ear-shape')
const head = (left, right) => `<g transform="translate(-37 -81) scale(.86)">${left}</g>
    <g transform="translate(36 -80) scale(-.87 .87)">${right}</g>
    ${use('fur')}`
const movingHead = (ear = earShape) =>
  head(`<g>${swing(-19, 6.4, 1, 1, 8)}${ear}</g>`, `<g>${swing(-24, 7.3, 2.8, 1, 8)}${ear}</g>`)
const muzzle = (smile, movement = sniff(1)) =>
  `<g transform="translate(1 4) scale(1.09)"><g>${movement}${use('nose')}${smile}</g></g>`
// The accessory trails the tilt, then rocks back once on its own pivot.
const rock = (curious) =>
  move('rotate', curious ? '0;0;5;-3;1;0' : '0;0;-3;2;-1;0', tiltPeriod, 1, '0;.63;.68;.75;.81;1')
const crown = (curious) => `<ellipse cx="-5" cy="-93" rx="20" ry="3.5" fill="#803728" opacity=".34"/>
    <g transform="translate(-5 -92)"><g>${rock(curious)}${use('fruit')}</g></g>`
const restingMouth = `<path d="M-7-33v5m-10 2q6 5 10-2q5 5 10 1" stroke="#402122" stroke-width="2.9" fill="none"/>`
const inline = (_, content) => content
function face(state, layer, animated, catchFruit) {
  const bath = animated && state === 'bath',
    idle = state === 'idle',
    busy = state === 'busy',
    happy = state === 'happy'
  if (idle && animated) {
    const ears = movingHead(`<g>${yawn.ears}${earShape}</g>`)
    const features = yawn.features(muzzle(restingMouth + yawn.mouth + bubble) + napEyes)
    return ears + features + layer('crown', crown(false))
  }
  const open = idle || happy ? '' : layer('open', awakeEyes)
  if (catchFruit) {
    return `<g>
      ${layer('head', movingHead())}
      ${muzzle(oops.mouth(restingMouth))}
      ${oops.eyes(open)}${oops.crown(rock(true))}
    </g>`
  }
  const curious = animated && state === 'awake'
  const eyes = idle
    ? napEyes
    : happy
      ? laugh
      : bath
        ? `<g>${pulse('1;1;0;0;1;1', 12, 0, '0;.48;.50;.84;.86;1')}${open}</g>
   <g opacity="0">${pulse('0;0;1;1;0;0', 12, 0, '0;.48;.50;.84;.86;1')}${napEyes}</g>`
        : open
  const gaze = busy && animated ? focus.eyes(eyes) : eyes
  const specs = busy ? (animated ? focus.glasses : use('specs')) : ''
  const smile = happy
    ? `<path d="M-17-28Q-7-24 3-28Q2-16-6-16Q-15-16-17-28" fill="#421f29"/><path d="M-13-20Q-7-26 0-20Q-6-13-13-20" fill="#ff9b94"/>`
    : restingMouth
  return `<g>
    ${layer('head', movingHead())}
    ${layer(happy ? 'grin' : 'muzzle', muzzle(smile))}
    ${gaze}${specs}
    ${layer(curious ? 'tilt' : 'crown', crown(curious))}
  </g>`
}
function paws(state, animated) {
  if (state === 'idle' && animated) return yawn.paws
  if (state === 'happy') {
    const wave = move('rotate', '0;28;-9;25;-5;0;0', 2.9, 0.6, '0;.16;.29;.42;.56;.7;1')
    return `${use('paw-shape', -39)}<g transform="translate(43 -1)"><g>${wave}
      <path d="M-9-13Q-12 5 0 5T9-13" fill="#ad613d" stroke="#532831" stroke-width="2.8"/>
      <path d="M-13-15Q-14-26-8-26Q-1-34 7-27Q15-26 13-15Q12-4 0-5Q-11-4-13-15Z" fill="url(#paw)" stroke="#532831" stroke-width="2.8"/>
      <g fill="#803e37"><ellipse cy="-13" rx="6" ry="4"/><path d="M-7-20v.1M0-23v.1M7-20v.1" stroke="#803e37" stroke-width="4.6"/></g>
    </g></g>`
  }
  if (state === 'busy' && animated) return focus.paws
  return use('paw-shape', -39) + use('paw-shape', 36)
}
function expression(state) {
  if (state === 'idle')
    return `<g fill="none" stroke="#bbc9ff" stroke-width="4"><g>${move('translate', '0 1;0 -5;0 1', 4)}${pulse('.6;1;.6', 4)}<path d="M59-73h10l-10 10h10M65-94h13L65-80h13"/></g></g>`
  if (state === 'happy') return kiss
  if (state === 'busy')
    return [0, 1, 2]
      .map(
        (i) =>
          `<circle cx="${47 + 13 * i}" cy="-109" r="4.3" fill="#b4c6ff">${pulse('.35;1;.35;.35', 1.8, 1.8 - i * 0.25)}</circle>`,
      )
      .join('')
  if (state === 'awake')
    return `<path d="M-68-110q0 12 11 12q-11 0-11 12q0-12-11-12q11 0 11-12" fill="#ffe09b">${pulse('.52;1;.52', 3.3)}</path>`
  return [-75, 73, 81]
    .map(
      (x, i) =>
        `<g transform="translate(${x} -4)"><g opacity="0">${move('translate', '0 0;2 -8;-2 -22;4 -36', 3 + i * 0.55, i + 0.6)}${pulse('0;.7;.55;0', 3 + i * 0.55, i + 0.6)}<circle r="${i + 3}" stroke="#c1e6ff" fill="#8bbaf344"/><circle cx="-1" cy="-1" r="1.25" fill="white"/></g></g>`,
    )
    .join('')
}
export function actor(state, layer = inline, animated = true, mandarin = true) {
  const idle = state === 'idle'
  const busy = state === 'busy'
  let body = use('body')
  const catchFruit = animated && mandarin && state === 'awake'
  let head = face(state, layer, animated, catchFruit)
  if (animated) {
    // Expand from the waterline. The shoulders lead the head by a fraction of a breath.
    const period = busy ? 3.2 : 4.7
    const breath = move('scale', '1;1.006 1.03;1.018 1.08;1.014 1.06;1.004 1.02;1', period, 0.18)
    body = layer(busy ? 'work' : 'breath', `<g>${breath}${body}</g>`)
    const bob = move(
      'translate',
      idle ? '0 5;0 4;0 1;0 2;0 4;0 5' : '0 3;0 2;0 0;0 .7;0 2.5;0 3',
      period,
    )
    const tilt = swing(state === 'awake' ? -6 : 3, tiltPeriod, 1, 0, -13)
    if (idle) head = `<g>${yawn.stretch}${head}</g>`
    head = `<g>${bob}<g>${tilt}${head}</g></g>`
  }
  if (idle) head = `<g transform="rotate(-7 0 -12)">${head}</g>`
  let effect = !animated && state === 'bath' ? '' : expression(state)
  if (idle && animated) effect = `<g>${yawn.quiet}${effect}</g>`
  const forepaws = catchFruit ? oops.paws : paws(state, animated)
  return `<g transform="translate(90 140)">${body}${head}${forepaws}${effect}</g>`
}
export function single(state, align) {
  const defs = {
    bath: openEyeDefs,
    idle: closedEyeDefs,
    awake: openEyeDefs,
    busy: artDefs,
    happy: closedEyeDefs,
  }[state]
  return svg('0 0 180 156', '<defs>' + defs + '</defs>' + actor(state), align)
}
// Studio thumbnails, reduced motion and the contact sheet use a static layout.
const at = (col, artwork) => `<g transform="translate(${180 * col} 0)">${artwork}</g>`
const rest = states.map((s, i) => at(i, actor(s))).join('')
export const sheet = svg('0 0 900 156', '<defs>' + artDefs + '</defs>' + rest)

const visibleIn = (poses, artwork) => `<g class="${poses}" display="none">${artwork}</g>`

function between(sleeping) {
  const halfOpen = `<g transform="translate(0 -52) scale(1 .45)">${use('eye', -36)}${use('eye', 27)}</g>`
  const eyes = sleeping
    ? napEyes
    : visibleIn('happy', laugh) +
      visibleIn('awake busy', halfOpen) +
      visibleIn('busy', '<use href="#specs" y="10" opacity=".76"/>')
  const paw = sleeping
    ? use('paw-shape', 36)
    : visibleIn('happy', use('paw-shape', 42, -9)) + visibleIn('awake busy', use('paw-shape', 36))
  return `<g transform="translate(90 ${140 + 156})">
    ${use('body')}
    <g transform="translate(0 3)">
      <g${sleeping ? ' transform="rotate(-4)"' : ''}>
        ${use('head')}${use('muzzle')}${eyes}${use('crown')}
      </g>
    </g>
    ${use('paw-shape', -39)}
    ${paw}
  </g>`
}

const blinkFrame = `<g transform="translate(90 ${140 + 2 * 156})">${use('body')}<g transform="translate(0 5)">
  ${use('head')}${use('muzzle')}${napEyes}${use('crown')}
</g>${use('paw-shape', -39)}${use('paw-shape', 36)}</g>`

// Both animated sheets switch on the same closed-eye row. Sleeping Yuzu
// never needs to load the open eyes, glasses, waving paw or typing loops.
export function cast(variant, { mandarin = true } = {}) {
  const sleeping = variant === 'idle'
  const animated = variant !== 'static'
  const poses = { idle: ['idle'], chat: activeStates, static: states }[variant]
  const shared = new Map()
  function layer(id, content) {
    shared.set(id, content)
    return use(id)
  }
  // Keep the blink rows neutral even if typing interrupts a yawn.
  if (sleeping) {
    layer('head', head(earShape, earShape))
    layer('muzzle', muzzle(restingMouth, ''))
  }
  const main = poses
    .map((state, i) => {
      const pose = actor(state, layer, animated, mandarin)
      if (!animated) return at(i, pose)
      return sleeping ? pose : visibleIn(state, pose)
    })
    .join('')
  const layers = [...shared].map(([id, content]) => `<g id="${id}">${content}</g>`).join('')
  const content = '<defs>' + (sleeping ? closedEyeDefs : artDefs) + layers + '</defs>' + main
  if (!animated) return svg('0 0 900 156', content)
  const style = sleeping ? '' : `<style>${poseStyles}</style>`
  return svg('0 0 180 468', style + content + between(sleeping) + blinkFrame, 'xMinYMin meet')
}
