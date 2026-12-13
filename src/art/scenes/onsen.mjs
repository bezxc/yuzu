import { snowfall, frost, winterBank, chimney, smoke, snowCap } from './winter.mjs'
import { gradient, motion, pulse, svg, use } from '../svg.mjs'

// The waterline under the front paws is at (340, 183) in this viewBox.
const path = (d, fill) => `<path fill="#${fill}" d="${d}"/>`
const drift = (values, time, offset) => motion('translate', values, time, offset)
const halo = gradient('halo', ['ffc165.85', 'ff91300'], true)
const palette = (winter) =>
  [
    gradient(
      'dusk',
      winter ? ['0b1936', '234678', '548abc', 'b2cced'] : ['10172d', '343a6b', '9b7091', 'f9ab85'],
    ),
    gradient(
      'pool',
      winter ? ['265377', '48a8b8', '335789', '142445'] : ['20516c', '388990', '194360', '152038'],
    ),
    gradient('gold', ['fff3af', 'ffaa52', 'e76a40']),
    halo,
    gradient('lunar', ['ffdc9b.65', 'ffb9800'], true),
    gradient('rock', ['52587a', '222944', '121829']),
  ].join('')

// The gradient is white throughout. Use its alpha directly so each frame
// can skip luminance conversion while keeping the same soft edge.
const vignette = `<radialGradient id="fade">
  <stop offset=".49" stop-color="white"/><stop offset=".73" stop-color="white" stop-opacity=".86"/><stop offset=".90" stop-color="white" stop-opacity=".26"/>
  <stop offset="1" stop-color="white" stop-opacity="0"/>
</radialGradient>
<mask id="v" mask-type="alpha"><ellipse cx="340" cy="122" rx="340" ry="118" fill="url(#fade)"/></mask>`
const glow = `<circle id="glow" r="52" fill="url(#halo)"/>`
const star = `<path id="star" d="M0-6Q1 0 5 0Q0 1 0 6Q-1 0-5 0Q0-1 0-6" fill="#ffebbc"/>`
const pine = (snow) =>
  `<g id="pine"><path d="M0 0l-15 2 9-14-6 2 8-14-5 2 9-24 9 24-5-2 8 14-6-2 9 14Z"/>${snow?.pine ?? ''}</g>`

const stars = Array.from(
  { length: 50 },
  (_, i) => `M${89 + ((i * 131) % 491)} ${19 + ((i * i * 31) % 83)}h.1`,
).join('')
const night = `<path fill="url(#dusk)" d="M0 0H680V154H0Z"/>
<g transform="translate(-18 -4)"><circle cx="185" cy="67" r="79" fill="url(#lunar)"/>
<circle cx="185" cy="67" r="24" fill="#fff1c8"/>
<path fill="#ffd7a6" d="M168 51q-10 38 38 27a24 24 0 0 1-38-27"/></g>
<path d="${stars}" stroke="#e0e9ff" stroke-width="1.7" opacity=".8"/>
`
const skyMotion = `<g>${pulse('.4;1;.4', 4.2)}${use('star', 133, 85)}${use('star', 268, 51, 0.9)}${use('star', 401, 64, 1.2)}</g>
<g opacity="0">${motion('translate', '0 0;0 0;-85 38', 13, 3, '0;.93;1')}${pulse('0;0;1;0', 13, 3, '0;.93;.96;1')}
<path d="M455 18l-46 22 3-4" fill="#ffead2"/></g>
<g fill="#ffd8cd" fill-opacity=".48">${drift('-5 0;12 0;-5 0', 31)}
<path d="M88 73q12-6 28-4 9-5 18 2l31 2zM177 60l17-2q8-10 21-1l21 3zM368 85q17-7 32-6 19-9 29 1l24 5z"/></g>`

const mountains = `${path('M0 140l80-39 24 9 38-16 60 17 42-7 48 13 52-17 28 8 60-27 56 23 62-24 130 44v30H0', '685d89')}
${path('M88 138Q157 119 207 80L234 80Q276 118 352 139', '3c4673')}
${path('M124 128Q187 108 207 80H224L180 117 197 99 161 123', '5c6191')}
${path('M176 101Q197 88 207 79L234 79Q246 90 266 102L240 93 244 100 225 90 218 95 221 89 205 99 210 91', 'c3c4e6')}
${path('M188 96L207 79H234L237 82 206 86', 'ffdfc8')}
${path('M0 131Q90 90 164 117T270 119Q314 109 366 124Q443 82 489 114T680 86V155H0', '2a3557')}
<g fill="#192743">${[
  [97, 132, 1.5],
  [121, 139, 1],
  [142, 138, 1.4],
  [164, 140, 0.9],
  [183, 142, 0.76],
  [208, 145, 0.6],
  [230, 144, 0.75],
  [262, 149, 0.56],
  [404, 142, 1.15],
  [422, 143, 0.86],
  [536, 142, 1.3],
  [563, 145, 1.8],
]
  .map((p) => use('pine', ...p))
  .join('')}
<path d="M0 110Q90 107 200 135T435 128L607 100H680V157H0Z"/></g>`

// Bathhouse across the water. Roof tiles and shoji screens share one module.
const houseDefs = (snow) => `<g id="roof">
  ${path('M-65 0Q-32 0-14-20H14Q32 0 65 0L55 7H-55', '141d35')}
  ${path('M-64-1Q-32-3-15-22H15Q35-2 64-1Q29 4-29 2Z', '46527c')}
  <path d="M-58-1Q-32-4-15-22H15Q36-2 58-1M-22-23Q0-20 22-23" stroke="#8284a1" stroke-width="2.5" fill="none"/>
  <path d="M-38 0q14-3 20-12M-23 0l11-15M-9 0l4-16M9 0l-4-16M23 0L12-15M38 0Q24-3 18-12" fill="none" stroke="#272e50" stroke-width="2.4"/>
${snow?.roof ?? ''}
  <path d="M-53 6H53" stroke="#e58952" stroke-width="2"/>
</g>
<g id="screen">
  <path d="M0 0h24v22H0z" fill="url(#gold)"/>
  <path stroke="#8b4541" stroke-width="1.3" d="M6 0v22M12 0v22M18 0v22M0 11h24"/>
</g>
<g id="lamp">
  <path d="M0-17V13" stroke="#391e31" stroke-width="5"/>
  <ellipse rx="7" ry="10" fill="#ff7049"/><ellipse rx="4" ry="9" fill="#ffce6f"/>
  ${use('glow', 0, 0, 0.54)}
</g>`
const ryokan = `<g transform="translate(485 110)">
${use('glow', 0, 3, 1.5)}
${path('M-34-32H34V9H-34', '482a3d')}
${use('screen', -25, -26, 0.9)}${use('screen', 3, -26, 0.9)}
${use('roof', 0, -32, 0.72)}
${path('M-48 1H48V38H-48', '3d2334')}
${use('screen', -41, 9)}${use('screen', -12, 9)}${use('screen', 17, 9)}
${use('roof', 0, 0, '1 .8')}
<path stroke="#432535" stroke-width="3" d="M-55 27H55M-55 34H55M-46 26v14M-15 26v14M15 26v14M46 26v14"/>
${use('lamp', -51, 18)}${use('lamp', 51, 18)}
</g>`

const blossomDefs = `<g id="sakura">
  ${path('M-2-2C-12-5-8-13-2-9Q6-15 5-6Q14-8 12 0Q20 5 10 8Q5 15 0 9Q-9 11-7 6Q-18 6-14-1Q-11-6-2-2', 'aa5272')}
  ${path('M-9-3q-2-6 4-5 4-8 8-1 9-4 6 3 6 7-3 6Q3 6 0 2q-6 5-6-1Q-14 3-9-3', 'ef8b9b')}
  ${path('M-6-4q2-6 6-2 4-3 6 1l-6 2Q-4 1-6-4', 'ffd4b9')}
</g>`
const branch = `${path('M680 154Q580 77 529 62Q494 55 464 68L483 56 450 46 502 53 531 53 512 30 542 51Q592 52 680 70L680 150', '251f36')}
${[
  [449, 46, 0.75],
  [466, 46, 0.85],
  [482, 45, 1],
  [505, 44, 1.1],
  [531, 48, 1.2],
  [526, 65, 0.92],
  [551, 63, 1.6],
  [575, 82, 1.5],
  [554, 86, 0.75],
  [488, 39, 1.1],
  [430, 56, 0.48],
  [445, 66, 0.5],
]
  .map((p) => use('sakura', ...p))
  .join('')}`

function petal(x, y, seconds, delay) {
  return `<g transform="translate(${x} ${y})"><g>${drift('0 0;-18 21;-9 43;-31 68;-53 91', seconds, delay)}${pulse('0;1;1;1;0', seconds, delay)}${path('M-4 1Q-2-6 5-2Q3 4-4 1', 'ffb4bc')}</g></g>`
}

const pondDefs = (snow) => `<g id="grass">
  ${path('M0 0Q-16-3-18-15Q-7-13-3-5Q-10-19-4-29Q5-20 1-5Q5-19 18-20Q14-5 0 0', '286464')}
  ${path('M0 0Q-8-7-14-6Q-10 2 0 0Q15 1 19-9Q9-11 0 0M0-3Q5-18 15-18', '59936f')}
</g><g id="stone">
  <path d="M-25 0Q-22-12-13-15Q3-21 17-11L25-2Q25 4-2 5Q-21 6-25 0" fill="url(#rock)"/>
  ${path('M-23-4Q-16-18-1-17Q10-18 17-11L7-13Q-10-15-23-4', '777991')}
${snow?.stone ?? ''}
</g>
`
const floatDefs = `<g id="citrus">
  <ellipse rx="14" ry="3" cy="3" fill="#bbfaff" opacity=".6"/>
  <ellipse rx="9" ry="5.5" fill="#ff9429"/>
  ${path('M-7 0Q-5-7 3-4L-4-1', 'ffdc75')}${path('M0-4Q3-13 12-10Q9-3 0-4', 'a5d664')}
</g>
<path id="mist" fill="#c6f5ff" d="M0 0C18-23-16-24 5-49C-7-27 27-25 0 0"/>
<path id="glint" fill="none" stroke="#ffd28a" stroke-width="2.6" d="M-15 0h32M-7 5H8M-10 11H2M6 11h6M-3 18h10M-5 24h6"/>
`
const wave = `<path id="wave" fill="none" stroke="#a8f4ec" stroke-width="1.7" d="M-59-6C-107 8-30 13 0 11M-25-10L-46-8M-40 13C35 22 107 3 65-4"/>`

const banks = [
  [97, 162, 1.8],
  [139, 151, 1.2],
  [165, 156, 0.85],
  [188, 152, 0.66],
  [212, 150, 0.52],
  [254, 147, 0.61],
  [407, 148, 0.59],
  [438, 151, 0.84],
  [476, 149, 0.6],
  [511, 152, 0.92],
  [557, 156, 1.5],
  [586, 168, 1.7],
  [114, 171, 1.26],
  [143, 175, 0.63],
  [528, 170, '1.4 .93'],
  [581, 180, 1.7],
  [132, 198, 1.5],
  [186, 213, '1.7 1.24'],
  [244, 224, '1.52 .81'],
  [498, 213, '1.75 1.09'],
  [556, 193, 1.7],
]
const water = `<path d="M0 145Q341 139 680 145V240H0Z" fill="url(#pool)"/>
<path d="M95 155H600M170 166H220M249 154h21M387 154h28M423 161h70M163 187h40M208 199h58M282 210h19M314 211h45M371 206h21M462 183h34M382 202h75" stroke="#86d8e6" stroke-width="2" opacity=".42"/>
`
const reflections = `<g opacity=".66">${pulse('.47;.8;.47', 4)}${drift('-3 0;3 1;-3 0', 5)}
${use('glint', 480, 153, 1.1)}${use('glint', 517, 154, 0.5)}${use('glint', 439, 157, 0.68)}${use('glint', 198, 157, 1.2)}</g>
`
const shore = (winter) => `${use('grass', 95, 140, 1.7)}${use('grass', 567, 138, 1.45)}
${banks.map((p) => use('stone', ...p)).join('')}
${use('grass', 153, 198, 1.25)}${use('grass', 190, 204, 0.59)}${use('grass', 531, 178)}${use('grass', 508, 204, 1.28)}
${winter ? '' : `${use('sakura', 519, 200, 0.55)}${use('sakura', 170, 203, 0.49)}`}`

const toro = `<g transform="translate(203 141)">
  ${path('M-14 3L-6-4V-12H6V-4L14 3', '232139')}
  <path d="M-11-31H11V-12H-11Z" fill="url(#gold)"/>
  <path stroke="#26223a" stroke-width="3" d="M-11-31v20M11-31v20M-15-12H15M0-31v20"/>
  ${path('M-21-29L-3-40Q-8-45 0-49Q8-45 3-40L21-29Z', '282844')}
  ${path('M-21-29L-3-40H4L18-31 0-36', '787b96')}
</g>`
const lantern = `<g>${pulse('.77;1;.86;.96;.77', 4.5)}${use('glow', 203, 119, 0.8)}</g>`
const bamboo = `<g stroke-linecap="round">
  <path d="M128 157V112M110 116L164 132" stroke="#182338" stroke-width="17"/>
  <path d="M128 157V112M110 116L164 132" stroke="#809356" stroke-width="13"/>
  <path d="M125 156V112M110 113L163 129" stroke="#d3d888" stroke-width="3"/>
  <path d="M134 130l3-12M154 136l3-12" stroke="#4a603c" stroke-width="3"/>
  ${use('stone', 123, 163, '.89 .5')}
  <path d="M121 138l14 3M121 142l14 3" stroke="#483931" stroke-width="3"/>
  <ellipse cx="164" cy="132" rx="4" ry="7" fill="#35422a"/>
</g>`
const stream = `<g>
  <path d="M164 131Q178 136 176 172" fill="none" stroke="#8acacd" stroke-width="5"/>
  <path d="M164 130Q180 134 177 173" fill="none" stroke="#ddffff" stroke-width="2" stroke-dasharray="14 7">
    <animate attributeName="stroke-dashoffset" from="0" to="-21" dur=".55s" repeatCount="indefinite"/>
  </path>
  <g transform="translate(176 173)">${use('wave', 0, 0, '.23 .35')}
    <g opacity="0">${motion('scale', '.15;.39', 2.2)}${pulse('.8;0', 2.2)}${use('wave', 0, 0)}</g>
  </g>
</g>`
const duck = `<g transform="translate(5 -4)"><g>${drift('0 0;1 -2;0 0', 3.3)}
  <ellipse cx="433" cy="187" rx="22" ry="3" fill="#8de5e7"/>
  ${path('M421 176C417 161 439 161 436 177Q445 180 449 173Q453 190 430 188Q413 188 421 176', 'ffca45')}
  ${path('M423 173Q422 165 433 168L427 170M430 181L443 180Q437 189 430 181', 'fff49b')}
  ${path('M422 174L413 176Q414 180 423 179', 'ff803d')}
  <circle cx="426" cy="173" r="1.65" fill="#412c3e"/>
</g></g>`
// Bake the outer opacity into the keyframes. The base value still paints
// the same steam and ripple when Studio removes the animations.
function steam(x, y, size, time, delay) {
  return `<g transform="translate(${x} ${y}) scale(${size})"><use href="#mist" opacity=".29">
    ${drift('0 5;-4 -5;5 -19', time, delay)}${pulse('0;.29;.2436;0', time, delay)}
  </use></g>`
}
const waterline = `
<ellipse cx="340" cy="181" rx="84" ry="13" fill="#21365e" opacity=".66"/>
${use('wave', 340, 182)}
`
const spring = `<g transform="translate(340 182)"><use href="#wave" opacity=".55">
  ${motion('scale', '1;1.42', 4.6)}${pulse('0;.385;0', 4.6)}
</use></g>
${steam(246, 164, 1, 5, 1.7)}${steam(226, 168, 0.65, 4, 0)}${steam(421, 162, 1.2, 5.6, 3)}${steam(462, 175, 0.75, 4.8, 1)}
<g>${drift('0 0;3 -2;0 0', 5.5)}${use('citrus', 237, 185)}${use('citrus', 458, 193, 0.8)}</g>
${duck}`
const petals = petal(467, 56, 8, 2) + petal(545, 78, 10, 7) + petal(439, 63, 7, 5)
const frame = (defs, content) =>
  svg('0 0 680 240', `<defs>${defs}${vignette}</defs><g mask="url(#v)">${content}</g>`)

// Only the silhouettes crossing a moving element need clipping. These follow
// the pine and ridgeline, the lower edges of the bank stones and the spout.
const skyWindow =
  'M0 0H680V74H438.2V78.7L445.4 82.3H451V88.8L432 81 410 90.9H107.5L97 63 86.5 91H0Z'
const poolWindow =
  'M176 159Q186.25 158 186.25 154.3H449L461 149Q463.4 152.6 474.8 152Q483 151.7 488 150.6V152Q490 155 496 156.2L504 157Q496 161 493 170L498 178V200H176Z'
const lightWindow = 'M150 70H250V165H150V140H164A8.5 8.5 0 0 0 164 123.5L150 119Z'
const windowed = (id, outline, content) =>
  `<clipPath id="${id}"><path clip-rule="evenodd" d="${outline}"/></clipPath><g clip-path="url(#${id})">${content}</g>`

// Standalone artwork and the two theme images share the same drawing commands.
export function onsen(scene, weather) {
  const winter = scene === 'winter'
  const snow = winter ? frost : null
  const scenery = pine(snow) + houseDefs(snow) + (winter ? '' : blossomDefs) + pondDefs(snow)
  const background = palette(winter) + glow + scenery
  const moving = star + floatDefs
  const chimneyStack = winter ? chimney : ''
  const vapor = winter ? smoke : ''
  const inn = ryokan + (winter ? '' : branch)
  const distance = mountains + chimneyStack + inn
  const bank = shore(winter) + toro
  const snowbank = winter ? winterBank : ''
  const falling = weather ? (winter ? snowfall : petals) : ''
  const sky = windowed('skyline', skyWindow, skyMotion)
  const glints = windowed('pool-edge', poolWindow, reflections)
  const light = windowed('light', lightWindow + (winter ? snowCap : ''), lantern)
  return {
    landscape: frame(
      background + wave,
      night + distance + water + bank + bamboo + snowbank + waterline,
    ),
    effects: frame(
      halo + glow + moving + wave,
      sky + vapor + glints + light + stream + spring + falling,
    ),
    complete: frame(
      background + moving + wave,
      [
        night + skyMotion + mountains + chimneyStack + vapor + inn,
        water + reflections + bank + lantern + bamboo + stream + snowbank,
        waterline + spring + falling,
      ].join(''),
    ),
  }
}
