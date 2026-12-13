import { motion, pulse } from '../svg.mjs'

// Two identical tiles per depth plane keep the snowfall continuous at the loop point.
function flakes(count, width, time, offset) {
  const d = Array.from(
    { length: count },
    (_, i) =>
      `M${65 + ((i * 211 + offset * 23) % 550)} ${(i * i * 11 + i * 17 + offset * 31) % 193}h.1`,
  ).join('')
  return `<g stroke="#f1fbff" stroke-width="${width}" stroke-opacity=".83">
    ${motion('translate', '0 0;13 48;0 96;-6 144;0 193', time, offset)}
    <path id="snow${count}" d="${d}"/><use href="#snow${count}" y="-193"/>
  </g>`
}

export const snowfall = flakes(53, 2.4, 15, 4) + flakes(27, 4.1, 10, 7)
export const frost = {
  pine: `<path fill="#9fbadb" d="M0-46l-7 18 7-5 7 5zM-4-25l-6 12 10-6 10 6-6-12-4 3z"/>`,
  roof: `<path fill="#bdd5f1" d="M-65-3Q-34-4-19-24Q0-29 19-24Q32-5 64-4Q67 1 54 1L41 6Q29 5 26 1Q6 5-7 1Q-21-3-31 4Q-42 6-47 1Q-65 3-65-3"/>
  <path fill="#effaff" d="M-60-3Q-34-6-20-24Q-12-29 12-26Q19-27 25-18Q6-23-8-16Q-22-20-25-10L-37-8Q-45-1-60-3"/>`,
  stone: `<path d="M-23-5Q-20-20-5-19Q13-23 21-7Q13-5 6-7Q0-2-8-7Q-16-3-23-5" fill="#acc6e6"/>
  <path d="M-20-8Q-14-23 6-18Q13-18 17-11Q8-15 0-10L-8-12Z" fill="#ecf8ff"/>`,
}

export const chimney = `<path d="M503 72V53H513V76" fill="#28314d"/><path d="M502 54h12" stroke="#deeaff" stroke-width="4"/>`
export const smoke = `<g opacity=".44">${motion('translate', '0 0;2 -5;0 0', 5)}${pulse('.3;.6;.3', 7)}
<path d="M507 50C528 39 473 33 494 15C481 35 538 31 507 50" fill="#d4e4ff"/></g>`

export const snowCap = 'M181 112Q193 96 205 100Q213 98 225 112Q201 106 181 112'

// A small snow rabbit with two leaves for ears.
export const winterBank = `<g transform="translate(537 146)">
  <path d="M-5-13Q-18-33-2-29L3-10Q5-35 17-28Q17-17 6-12" fill="#76b89f" stroke="#28465f" stroke-width="2"/>
  <path d="M-19 0Q-18-19 0-18Q18-19 19 0Z" fill="#dceeff"/>
  <path d="M-15-6Q-8-21 7-15Q0-15-8-7Z" fill="#fff"/>
  <path d="M-9-6h.1M4-6h.1" stroke="#b7404a" stroke-width="4"/>
</g>
<path d="${snowCap}M102 112Q103 106 122 110Q127 103 135 111L161 124Q147 126 102 112" fill="#d6eafa"/>`
