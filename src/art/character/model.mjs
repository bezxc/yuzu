import { motion, gradient } from '../svg.mjs'
// Local origin is at the waterline. The paws stay planted as the head moves.
const radial = (id, x, y, colors) =>
  gradient(id, colors, true).replace('Gradient id=', `Gradient cx="${x}%" cy="${y}%" r="74%" id=`)
const coatPaint = [
  radial('coat', 37, 18, ['ffd894', 'e9a563', 'bd6e43', '915039']),
  radial('ear', 48, 45, ['ed9781', '9e4738', '693633']),
  radial('snout', 46, 15, ['c08155', 'a55e3c', '80412f']),
  radial('pink', 50, 50, ['ff9279', 'ff867000']),
].join('')
const eyePaint = gradient('pupil', ['361d26', '411f22', '8e4933'])
const pawPaint = gradient('paw', ['ffe1a3', 'e7a261', 'a95936'])
const lensPaint = gradient('glass', ['e4faff.42', '7da9fd.05', '8b7bff.25'])
export const paint = coatPaint + eyePaint + pawPaint + lensPaint

export const body = `<g id="body">
<path fill="url(#coat)" stroke="#482630" stroke-width="3" d="M-65-1C-70-18-58-45-43-54L32-58C57-46 72-20 66-1Q12 6-65-1Z"/>
<path d="M34-3Q68-8 49-41Q67-24 64-2" fill="#723131" opacity=".6"/>
<path fill="#f3be84" d="M-39-1Q-32-37 27-20L34 1Z"/>
<path fill="#ffdda5" d="M-23 0Q-16-9-6-4L0-7L1-4Q9-6 19 0Z"/>
</g>`
export const ear = `<g id="ear-shape">
<path d="M-9 10C-22-1-15-17-4-17Q11-18 12 0L6 10Z" fill="url(#paw)" stroke="#492831" stroke-width="3.3"/>
<path d="M-6 7Q-16-9-5-11Q4-13 6 1Z" fill="url(#ear)"/>
<path d="M-10-10Q-8-14-4-14" stroke="#ffe5ae" stroke-width="2.4" fill="none"/></g>`
// The whiskers follow each sniff just after the muzzle.
export const sniff = (delay) =>
  motion('translate', '0 0;0 0;0 -2;0 0;0 -1.3;0 0;0 0', 5.9, delay, '0;.37;.4;.44;.47;.51;1')
export const head = `<g id="fur">
<path fill="url(#coat)" stroke="#502932" stroke-width="3.1" d="M-59-38C-58-53-51-57-47-70Q-38-94-12-93Q-6-99 1-98L-2-94Q6-97 11-95L9-92Q40-92 49-64C51-54 62-47 60-32Q59-9 27-7Q-14-2-41-12Q-61-19-59-38Z"/>
<path fill="#ffd69e" opacity=".38" d="M-54-30Q-57-46-38-47Q-25-47-15-40Q17-41 24-45Q46-54 53-36C56-7-40 5-54-30"/>
<path fill="#783735" opacity=".24" d="M-57-32Q-50-14-26-16L-30-13Q10-6 34-17L31-14Q54-18 58-38Q62-6 4-7Q-51-6-57-32"/>
<path fill="#fff1bc" opacity=".52" d="M-38-74Q-28-88-9-87L-18-84L-10-83Q-26-82-38-74M19-85Q30-82 35-75L25-80L27-77Z"/>
<path d="M-48-61Q-41-84-21-85M33-81Q46-70 46-61" stroke="#ffe5b1" stroke-width="2.6" fill="none"/>
<path fill="#a75b37" opacity=".58" d="M-35-70l11-3-7 5zm5 4 9-5-5 5zM24-72l8 3-9 1zm10 3 4 4-6-2z"/>
<g fill="url(#pink)"><ellipse cx="-43" cy="-35" rx="13" ry="9"/><ellipse cx="37" cy="-34" rx="15" ry="10"/></g>
<path d="M-47-36l-2 3m7-3-2 3m6-3-2 3m72-2-2 3m7-3-2 3m7-3-2 3" fill="none" stroke="#fff1cd" opacity=".8" stroke-width="1.7"/>
<path d="M-40-26l-16-3m17 7-14 3m83-8 18-3m-18 8 16 3" stroke="#783931" stroke-width="1.7" opacity=".8">
  ${sniff(0.94)}
</path>
</g>`
export const muzzle = `<g id="nose">
<path d="M-32-29Q-31-55-11-55H-1Q20-54 20-30Q21-9-5-10Q-35-8-32-29" fill="#7b3330" opacity=".43"/>
<path d="M-33-29Q-32-56-13-56H-2Q18-55 18-31Q20-13-6-13Q-34-12-33-29Z" fill="url(#snout)"/>
<path d="M-25-46Q-21-54-12-53" fill="none" stroke="#ebac72" stroke-width="2.2"/>
<path d="M-19-43q-1-4 3-2q7 2 5 8q-5 0-8-6M4-43q1-4-3-2q-7 2-5 8q5 0 8-6" fill="#3c2025"/>
<g fill="#ffd7a3" opacity=".75"><circle cx="-24" cy="-34" r="1"/><circle cx="-20" cy="-31" r="1"/><circle cx="7" cy="-32" r="1.2"/><circle cx="11" cy="-35" r="1"/></g>
</g>`
export const eye = `<g id="eye">
<ellipse cy="1" rx="8.2" ry="9.8" fill="#ffd298"/>
<ellipse rx="7.5" ry="9.2" fill="url(#pupil)" stroke="#50252a" stroke-width="1.25"/>
<ellipse cy="-1" rx="5.6" ry="6.8" fill="#281927"/>
<circle cx="-2.5" cy="-3.6" r="3.3" fill="#fffdf3"/><circle cx="3" cy="2.5" r="1.7" fill="#ffe5af"/>
<path d="M-5 4Q-2 8 4 5Q0 11-5 4" fill="#ffbd6d"/></g>`
export const orange = `<g id="fruit">
${radial('orange', 32, 18, ['ffe485', 'ffae27', 'f9731e', 'd74a13'])}
<path fill="url(#orange)" stroke="#733126" stroke-width="2.7" d="M0 0C-27 2-28-32-2-29C24-34 25 0 0 0Z"/>
<path d="M-14-16Q-13-22-7-23" stroke="#fff8b6" fill="none" stroke-width="3.2"/>
<path d="M-1-27l-3-6" stroke="#704329" stroke-width="3"/>
<g>${motion('rotate', '0 0 -29;0 0 -29;11 0 -29;-5 0 -29;0 0 -29;0 0 -29', 6.6, 1, '0;.34;.4;.46;.54;1')}
<path d="M-2-28Q2-45 19-38Q14-24-2-28Z" fill="#77af52" stroke="#405435" stroke-width="2.2"/>
<path d="M0-29Q6-35 14-36" fill="none" stroke="#d4ed84" stroke-width="1.6"/></g>
<path d="M8-7v.1m3-4v.1m-6 2v.1" stroke="#db5915" stroke-width="2.2"/></g>`
export const paw = `<g id="paw-shape">
<path d="M-13 4C-14-17 13-16 13 3Q13 11 6 10Q0 13-5 10Q-12 11-13 4Z" fill="url(#paw)" stroke="#532831" stroke-width="2.8"/>
<path d="M-5 5v4M3 5v4" stroke="#78372b" stroke-width="2.3"/>
<path d="M-8-3l4-3" stroke="#ffe7bc" stroke-width="2.4"/></g>`
export const glasses = `<g id="specs" stroke="#242237" stroke-width="4">
<circle cx="-36" cy="-52" r="16.5" fill="url(#glass)"/><circle cx="27" cy="-52" r="17.5" fill="url(#glass)"/>
<path d="M-19-54q14-9 29 0m-63 0-4-2m102 2 8-3" fill="none"/>
<path d="M-49-54q1-6 7-9M13-54q1-7 8-10" fill="none" stroke="#fff9cd" stroke-width="2.3"/></g>`
export const parts = { body, ear, head, muzzle, eye, orange, paw, glasses }
const common = body + ear + head + muzzle
export const closedEyeDefs = coatPaint + pawPaint + common + orange + paw
export const openEyeDefs = coatPaint + eyePaint + pawPaint + common + eye + orange + paw
export const artDefs = paint + Object.values(parts).join('')
