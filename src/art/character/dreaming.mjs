import { motion, pulse } from '../svg.mjs'
import { sleepPeriod } from './frames.mjs'

// Inflate after the yawn, then let the droplets fade before Auto rests.
const inflate = motion(
  'scale',
  '0;0;.18 .15;.65 .61;.82 .84;.7 .65;1.02 .96;1 1.05;1.13 1.06;0;0',
  sleepPeriod,
  0,
  '0;.27;.278;.295;.306;.322;.341;.35;.355;.356;1',
)
const scatter = motion('scale', '0;0;.82;1.28;1.44;0;0', sleepPeriod, 0, '0;.355;.356;.363;.37;.371;1')
const fade = pulse('0;0;1;.8;0;0', sleepPeriod, 0, '0;.355;.356;.362;.37;1')

// Scale from the nostril so the film stays attached through every sniff.
export const bubble = `<g transform="translate(2 -40)">
  <g transform="scale(0)">${inflate}
    <circle cx="15" cy="8" r="17" fill="#64c8ff" fill-opacity=".62" stroke="#dcf8ff" stroke-width="2"/>
    <path d="M3 5Q6-4 16-5" fill="none" stroke="#fff" stroke-width="3.3"/>
    <circle cx="21" cy="-4" r="1.7" fill="#fff"/>
    <path d="M3 15Q17 28 29 11Q23 32 3 15" fill="#ffdae9"/>
  </g>
  <g transform="translate(18 9)"><g transform="scale(0)" opacity="0">${scatter}${fade}
    <path d="M-14-12l-3-3M4-17l1-5M18-6l4-1M14 12l4 4M-6 17l-2 4M-17 5l-4 1" stroke="#dcf8ff" stroke-width="3"/>
  </g></g>
</g>`
