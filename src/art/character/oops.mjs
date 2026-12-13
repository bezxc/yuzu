import { motion, pulse, use } from '../svg.mjs'
import { tiltPeriod } from './frames.mjs'

// The catch always lands in the still part of the head tilt.
const period = Number((3 * tiltPeriod).toFixed(2))
const move = (type, values, times) => motion(type, values, period, 0, times)

// Roll past the ear, land in the paw and spring back onto the crown.
// Coordinates follow the center of the mandarin, 15 units above its base.
const path = move(
  'translate',
  '0 0;0 0;-4 0;4 0;22 1;40 7;53 18;63 32;68 52;68 59;67 54;67 54;68 59;65 38;59 22;46 7;34 2;23 0;11 0;1 2;-3 -1;0 0;0 0',
  '0;.07;.082;.094;.102;.11;.118;.125;.132;.137;.143;.154;.161;.17;.174;.18;.186;.192;.198;.204;.21;.218;1',
)
const roll = move(
  'rotate',
  '0;0;-12;19;41;14;-18;-6;-15;-24;5;8;-3;0;0',
  '0;.07;.082;.102;.114;.125;.137;.145;.161;.182;.196;.204;.211;.218;1',
)
export const crown = (rock) => `<ellipse cx="-5" cy="-93" rx="20" ry="3.5" fill="#803728" opacity=".34">
  ${pulse('.34;.34;0;0;.34;.34', period, 0, '0;.091;.104;.195;.204;1')}
</ellipse>
<g transform="translate(-5 -107)"><g>${path}<g>${roll}<g transform="translate(0 15)"><g>${rock}${use('fruit')}</g></g></g></g></g>`

const look = move(
  'translate',
  '0 0;0 0;2 -5;4 -3;3 1;3 1;3 -5;0 -6;0 0;0 0',
  '0;.094;.11;.123;.137;.161;.177;.198;.217;1',
)
export const eyes = (open) => `<g>${look}${open}</g>`
const gasp = move('scale', '0;0;1;.82;1;0;0', '0;.107;.118;.15;.162;.182;1')
export const mouth = (smile) => `<g>${pulse('1;1;0;0;1;1', period, 0, '0;.107;.114;.166;.182;1')}${smile}</g>
<g transform="translate(-7 -25)"><g transform="scale(0)">${gasp}
  <ellipse rx="7" ry="8" fill="#401f29"/><path d="M-4 4Q0 0 4 4Q0 9-4 4" fill="#ff9b94"/>
</g></g>`

// Cushion the catch, dip to load the throw and follow through after release.
const times = '0;.11;.116;.126;.132;.137;.143;.154;.161;.17;.174;.18;.191;.198;1'
const reach = move('scale', '0;0;.19;.62;.7;.55;.65;.65;.55;.94;1;.75;.13;0;0', times)
const lift = move(
  'translate',
  '0 0;0 0;8 -7;25 -26;27 -31;27 -24;26 -29;26 -29;27 -24;24 -45;20 -47;17 -32;5 -5;0 0;0 0',
  times,
)
const curl = move('rotate', '0;0;10;32;24;15;21;21;14;-7;-22;-8;4;0;0', times)
export const paws = `${use('paw-shape', -39)}
<g transform="translate(46 0)"><g transform="scale(0)">${reach}
  <path d="M-5-5Q7-18 2-43L21-46Q36-9 12 3Q0 9-5-5Z" fill="url(#paw)" stroke="#532831" stroke-width="2.8"/>
</g></g>
<g transform="translate(36 0)"><g>${lift}<g>${curl}${use('paw-shape')}</g></g></g>`
