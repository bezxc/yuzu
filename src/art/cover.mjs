import { actor } from './character/actor.mjs'
import { svg } from './svg.mjs'
import { artDefs } from './character/model.mjs'

// Compose the README cover from the same layers as the Winter Beanie preset.
export function cover(catalog) {
  const { accessories, scenes } = catalog
  const defs = artDefs.replace(accessories.orange, () => accessories.beanie)
  const scene = scenes.winter.weather.replace(/^<svg[^>]*>|<\/svg>$/g, '')
  return svg('0 0 1000 286', `<title>Yuzu, a capybara for T3 Code</title>
  <defs>
    <linearGradient id="sky" x2="1" y2=".5">
      <stop stop-color="#181926"/><stop offset=".58" stop-color="#101626"/><stop offset="1" stop-color="#101115"/>
    </linearGradient>
    ${defs}
  </defs>
  <rect width="1000" height="286" rx="22" fill="url(#sky)"/>
  <path d="M37 179h.1M116 29h.1M173 64h.1M321 237h.1M381 77h.1M51 235h.1M268 252h.1M395 184h.1M362 133h.1M794 27h.1M922 72h.1M911 231h.1" stroke="#cad6ff" stroke-width="2.7" opacity=".58"/>
  <g transform="translate(309 23)">
    ${scene}
    <g transform="translate(250 35)">${actor('bath')}</g>
  </g>
  <g fill="#ffd69b"> <use href="#star" x="55" y="61"/><use href="#star" x="357" y="95"/><use href="#star" x="380" y="215"/></g>
  <g fill="none" stroke="#fff1db" stroke-width="18">
    <path d="M79 91l30 43v33m0-33 30-43M155 118v31q0 19 18 19t18-19v-31m0 31v18M218 118h36l-36 49h38M282 118v31q0 19 18 19t18-19v-31m0 31v18"/>
    <path d="M291 94q4-32 40-30-4 31-40 30Z" fill="#9bcf77" stroke="none"/>
    <path d="M289 96q12-14 27-21" stroke="#d8ee9a" stroke-width="3"/>
  </g>
  <text x="198" y="214" text-anchor="middle" fill="#c6cae1" font-family="system-ui,sans-serif" font-size="21" font-weight="500">A capybara for T3 Code</text>`)
}
