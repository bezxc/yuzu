import { motion as move, pulse, svg } from './common.mjs'
import { artDefs } from './model.mjs'

const use = (id, x = 0, y = 0) => `<use href="#${id}" x="${x}" y="${y}"/>`
const swing = (angle, time, delay, x, y) =>
  move(
    'rotate',
    [0, 0, angle, -angle * 0.3, 0, 0].map((a) => a + ' ' + x + ' ' + y).join(';'),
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
const head = `<g transform="translate(-37 -81) scale(.86)"><g>${swing(-23, 6, 1, 1, 8)}${use('ear-shape')}</g></g>
    <g transform="translate(36 -80) scale(-.87 .87)"><g>${swing(-25, 7, 3, 1, 8)}${use('ear-shape')}</g></g>
    ${use('fur')}`
const muzzle = (smile) =>
  `<g transform="translate(1 4) scale(1.09 1.09)"><g>${move('translate', '0 0;0 0;0 -1.6;0 0;0 -1.1;0 0;0 0', 5.9, 1, '0;.37;.4;.44;.47;.51;1')}${use('nose')}${smile}</g></g>`
const crown = (busy) => `<ellipse cx="-5" cy="-93" rx="20" ry="3.5" fill="#803728" opacity=".34"/>
    <g transform="translate(-5 -92)"><g>${move('rotate', '-4;3;-4', busy ? 2.2 : 5.7)}${use('fruit')}</g></g>`
const inline = (_, content) => content
function face(state, layer) {
  const bath = state === 'bath',
    idle = state === 'idle',
    busy = state === 'busy',
    happy = state === 'happy'
  const open = layer('open', awakeEyes)
  const eyes = idle
    ? napEyes
    : happy
      ? laugh
      : bath
        ? `<g>${pulse('1;1;0;0;1;1', 12, 0).replace('repeatCount', 'keyTimes="0;.48;.50;.84;.86;1" repeatCount')}${open}</g>
   <g opacity="0">${pulse('0;0;1;1;0;0', 12, 0).replace('repeatCount', 'keyTimes="0;.48;.50;.84;.86;1" repeatCount')}${napEyes}</g>`
        : open
  const smile = happy
    ? `<path d="M-17-28Q-7-24 3-28Q2-16-6-16Q-15-16-17-28" fill="#421f29"/><path d="M-13-20Q-7-26 0-20Q-6-13-13-20" fill="#ff9b94"/>`
    : `<path d="M-7-33v5m-10 2q6 5 10-2q5 5 10 1" stroke="#402122" stroke-width="2.9" fill="none"/>`
  return `<g>
    ${layer('head', head)}
    ${layer(happy ? 'grin' : 'muzzle', muzzle(smile))}
    ${eyes}${busy ? use('specs') : ''}
    ${layer(busy ? 'quick' : 'crown', crown(busy))}
  </g>`
}
function paws(state) {
  return [-39, 36]
    .map((x, i) => {
      const wave = state === 'happy' && i === 1,
        busy = state === 'busy'
      const lift = wave
        ? move('translate', '0 -4;10 -18;7 -16;11 -18;0 -4;0 -4', 2.6, 0.6)
        : busy
          ? move('translate', '0 0;0 -6;0 0;0 0;0 -4;0 0;0 0', 1.72, 0.35 * i, '0;.12;.21;.33;.47;.56;1')
          : ''
      return `<g transform="translate(${x} 0)"><g>${lift}${wave ? '<path d="M0 9V0" fill="none" stroke="#a9623b" stroke-width="18"/>' : ''}${use('paw-shape')}</g></g>`
    })
    .join('')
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
export const states = ['bath', 'idle', 'awake', 'busy', 'happy']
export function actor(state, layer = inline) {
  const idle = state === 'idle',
    busy = state === 'busy'
  return `<g transform="translate(90 140)">
    ${use('body')}
    <g>${move('translate', idle ? '0 2;0 5;0 2' : '0 0;0 2.6;0 0', busy ? 2.5 : 4.7)}
      <g transform="rotate(${idle ? -7 : 0} 0 -12)"><g>${swing(state === 'awake' ? -7 : 3, 9.3, 1, 0, -13)}${face(state, layer)}</g></g>
    </g>
    ${paws(state)}${expression(state)}
  </g>`
}
export const single = (state) => svg('0 0 180 156', '<defs>' + artDefs + '</defs>' + actor(state))
// The contact sheet stays a single row. The animated theme uses two extra
// rows so the column can change while every pose shows the same blink.
const at = (col, row, artwork) => `<g transform="translate(${180 * col} ${156 * row})">${artwork}</g>`

function between(state) {
  const drowsy = state === 'idle'
  const eyes = drowsy
    ? napEyes
    : state === 'happy'
      ? laugh
      : `<g transform="translate(0 -52) scale(1 .45)">${use('eye', -36)}${use('eye', 27)}</g>`
  return `<g transform="translate(90 140)">
    ${use('body')}
    <g transform="translate(0 3) rotate(${drowsy ? -4 : 0})">
      ${use('head')}${use('muzzle')}${eyes}
      ${state === 'busy' ? '<use href="#specs" y="6" opacity=".58"/>' : ''}
      ${use('crown')}
    </g>
    ${use('paw-shape', -39)}${state === 'happy' ? use('paw-shape', 41, -8) : use('paw-shape', 36)}
  </g>`
}

const rest = states.map((s, i) => at(i, 0, actor(s))).join('')
export const sheet = svg('0 0 900 156', '<defs>' + artDefs + '</defs>' + rest)

export function cast(animated) {
  const shared = new Map()
  function layer(id, content) {
    shared.set(id, content)
    return use(id)
  }
  const main = states.map((s, i) => at(i, 0, actor(s, layer))).join('')
  let rows = ''
  if (animated) {
    layer(
      'blink',
      `<g transform="translate(90 140)">${use('body')}<g transform="translate(0 5)">
      ${use('head')}${use('muzzle')}${napEyes}${use('crown')}
    </g>${use('paw-shape', -39)}${use('paw-shape', 36)}</g>`,
    )
    rows = states.map((s, i) => at(i, 1, between(s)) + at(i, 2, use('blink'))).join('')
  }
  const layers = [...shared].map(([id, content]) => `<g id="${id}">${content}</g>`).join('')
  return svg('0 0 900 ' + (animated ? 468 : 156), '<defs>' + artDefs + layers + '</defs>' + main + rows)
}
