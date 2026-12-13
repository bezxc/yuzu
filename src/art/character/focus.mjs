import { motion, use } from '../svg.mjs'

// Fourteen typing loops put both paws back on the ledge at each handoff.
const tapPeriod = 1.98
const period = 14 * tapPeriod
const move = (type, values, times) => motion(type, values, period, 0, times)

// The frame slips down one side first. A quick push lifts it slightly
// above its usual position before it settles back onto the nose.
const slide = move(
  'translate',
  '0 0;0 0;0 2;0 6;0 8;0 8;0 6;0 -2;0 -3;0 1;0 0;0 0',
  '0;.15;.166;.184;.194;.213;.217;.224;.226;.232;.238;1',
)
const tip = move(
  'rotate',
  '0 0 -52;0 0 -52;3 0 -52;3 0 -52;-2 0 -52;0 0 -52;0 0 -52',
  '0;.166;.194;.213;.226;.236;1',
)
const glint = move('scale', '0;0;1;.65;0;0', '0;.226;.233;.238;.247;1')
export const glasses = `<g>${slide}<g>${tip}${use('specs')}
  <g transform="translate(-48 -64)"><g transform="scale(0)">${glint}
    <path d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fff3ba"/>
  </g></g>
</g></g>`

const glance = move(
  'translate',
  '0 0;0 0;0 4;0 5;0 5;0 0;0 0',
  '0;.163;.187;.194;.216;.223;1',
)
const blink = move('scale', '1 1;1 1;1 .08;1 .08;1 1;1 1', '0;.217;.221;.224;.23;1')
export const eyes = (open) =>
  `<g>${glance}<g transform="translate(0 -52)"><g>${blink}
    <g transform="translate(0 52)">${open}</g>
  </g></g></g>`

// The elbow stays low while the wrist swings out to meet the lower rim.
const times = '0;.193;.197;.205;.21;.213;.217;.224;.226;.232;.237;.246;.254;.257;1'
const reach = move('scale', '0;0;.12;.46;.72;.72;.79;.98;1;.94;.82;.42;.06;0;0', times)
const lift = move(
  'translate',
  '0 0;0 0;5 -4;14 -18;10 -30;10 -30;8 -32;5 -40;4 -42;5 -38;11 -33;14 -17;3 -2;0 0;0 0',
  times,
)
const curl = move('rotate', '0;0;8;26;24;24;21;14;12;13;18;26;5;0;0', times)
const adjust = `${use('paw-shape', -39)}
<g transform="translate(42 0)"><g transform="scale(0)">${reach}
  <path d="M-4-4Q1-20-10-39L8-42Q33-14 15 1Q1 10-4-4Z" fill="url(#paw)" stroke="#532831" stroke-width="2.8"/>
</g></g>
<g transform="translate(36 0)"><g>${lift}<g>${curl}${use('paw-shape')}</g></g></g>`

const typing = [-39, 36]
  .map((x, i) => {
    const tap = motion(
      'translate',
      '0 0;-1 -5;0 1;0 0;0 0;1 -3;0 1;0 0;0 0',
      tapPeriod,
      i * 0.26,
      '0;.09;.16;.2;.35;.45;.51;.56;1',
    )
    return `<g>${tap}${use('paw-shape', x)}</g>`
  })
  .join('')

// Switch during the gap between taps so neither paw jumps or doubles up.
const show = (values) =>
  `<animate attributeName="display" values="${values}" dur="${period}s" repeatCount="indefinite" keyTimes="0;.19;.26;1" calcMode="discrete"/>`
export const paws = `<g>${show('inline;none;inline;inline')}${typing}</g>
<g display="none">${show('none;inline;none;none')}${adjust}</g>`
