import { motion, pulse, use } from '../svg.mjs'
import { sleepPeriod as period } from './frames.mjs'

// A short stretch on the second breath, then a long nap. All tracks share
// one clock so Slow can stretch the entire gesture along with the breathing.
const move = (type, values, times) => motion(type, values, period, 0, times)

export const stretch = move(
  'rotate',
  '0 0 -12;0 0 -12;-1 0 -12;7 0 -12;9 0 -12;8 0 -12;-2 0 -12;0 0 -12;0 0 -12',
  '0;.14;.155;.18;.19;.205;.23;.248;1',
)
export const ears = move(
  'rotate',
  '0 1 8;0 1 8;-8 1 8;-31 1 8;-28 1 8;4 1 8;0 1 8;0 1 8',
  '0;.16;.175;.19;.211;.229;.24;1',
)

// Lift the snout and closed eyes together to tip the face back.
const lift = move(
  'translate',
  '0 0;0 0;0 1;0 -8;0 -10;0 -8;0 1;0 0;0 0',
  '0;.14;.155;.18;.19;.205;.225;.238;1',
)
export const features = (content) => `<g>${lift}${content}</g>`

const open = move(
  'scale',
  '0 0;0 0;.55 .18;.93 .9;1 1;.97 .93;.68 .35;0 0;0 0',
  '0;.155;.164;.18;.19;.204;.217;.223;1',
)
export const mouth = `<g transform="translate(-7 -27)"><g transform="scale(0)">${open}
  <path d="M-11 1Q0-7 11 1C14 9 10 21 0 21S-14 9-11 1" fill="#401f29"/>
  <path d="M-8 13Q-2 7 8 12C6 20-5 21-8 13" fill="#ff9b94"/>
</g></g>`

// The elbow stays at the composer edge. The paw follows an arc, arriving
// just after the mouth opens and lingering until the last exhale.
const pawTimes = '0;.164;.17;.18;.188;.195;.215;.224;.232;.236;1'
const reach = move('scale', '0;0;.12;.63;.95;1;.96;.62;.09;0;0', pawTimes)
const raise = move('rotate', '0;0;8;46;68;74;71;45;7;0;0', pawTimes)
const curl = move('rotate', '0;0;-12;-69;-100;-110;-105;-67;-10;0;0', pawTimes)
export const paws = `<g transform="translate(-39 0)"><g transform="scale(0)">${reach}
  <path d="M-10-3Q-8-20 19-27L30-12Q-10 19-10-3Z" fill="url(#paw)" stroke="#532831" stroke-width="2.8"/>
</g></g>
<g transform="translate(-16 4)"><g>${raise}
  <g transform="translate(-23 -4)"><g>${curl}${use('paw-shape')}</g></g>
</g></g>${use('paw-shape', 36)}`

export const quiet = pulse('1;1;0;0;1;1', period, 0, '0;.14;.16;.224;.25;1')
