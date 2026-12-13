import { orange } from './model.mjs'

// Shared anchor at the top of the head. All hats stay inside a 180 × 156 cell.
const snow = `<path d="M-19-18Q-16-33-2-29Q10-33 17-22Q14-17 8-20Q2-16-3-21Q-13-16-19-18" fill="#edfaff" stroke="#b4d7ec" stroke-width="1.5"/>`
const beanie = `<g id="fruit" stroke="#712f37" stroke-width="2.8">
  <path d="M-29 0Q-28-32 0-32Q28-32 29 0" fill="#e45446"/>
  <path d="M-17-8Q-15-22-9-26M-4-10L-2-25M10-10L7-25M21-8L16-22" fill="none" stroke="#ff9781"/>
  <path d="M-34-4Q-34-11-27-11Q0-16 29-10Q36-9 33 2Q32 7 26 6Q0 1-27 6Q-35 7-34-4" fill="#ffead2"/>
  <circle cy="-33" r="8" fill="#fff5df"/><path d="M-27-5V1M-19-6V0M-11-7V-2M-3-8V-2M6-8V-2M14-7V-1M23-5V1M29-4V1" stroke="#dfae93"/>
</g>`
const frog = `<g id="fruit" stroke="#264b39" stroke-width="2.6">
  <path d="M-30-1Q-31-30 0-29Q31-30 30-1" fill="#79b969"/>
  <path d="M-29-8Q0-14 29-8L38 0Q39 9 25 6Q0 2-25 6Q-39 9-38 0Z" fill="#99d879"/>
  <path d="M-18-17Q-14-13-9-17M9-17Q14-13 18-17" stroke="#f49e85" stroke-width="4"/>
  <path d="M-6-18Q0-12 6-18" fill="none"/>
  ${[-16, 16].map((x) => `<circle cx="${x}" cy="-28" r="10" fill="#b5de78"/><circle cx="${x}" cy="-28" r="5" fill="#263531"/><circle cx="${x - 1}" cy="-30" r="2" fill="white" stroke="none"/>`).join('')}
</g>`
const towel = `<g id="fruit" stroke="#54617a" stroke-width="2.7">
  <rect x="-25" y="-16" width="50" height="18" rx="8" fill="#d1e6f4"/>
  <rect x="-21" y="-25" width="44" height="15" rx="7" fill="#fffdf3"/>
  <path d="M-11-23v11M-5-23v11M12-9v9" stroke="#80b3d3"/>
</g>`
export const accessories = {
  orange,
  frosted: orange.replace(/<\/g>$/, snow + '</g>'),
  beanie,
  frog,
  towel,
}
