export const chatStates = ['idle', 'awake', 'busy', 'happy']
export const states = ['bath', ...chatStates]

// A 180 × 468 strip fits by height, aligned left. Extra transparent width
// selects the pose via the SVG viewport ratio without scaling the drawing.
// Column 0 is reserved for the static bath. Chat columns start at 1.
// Place breakpoints halfway between ratios to tolerate fractional pixels.
const first = 50
const step = 10
const width = (ratio) => (ratio * 468) / 180
export const poseWidth = `calc(${width(first)}% + var(--capy-column) * ${width(step)}%)`

export const poseStyles = chatStates
  .map((state, index) => {
    const lower = first + (index + 0.5) * step
    const tilt = state === 'idle' ? '#half{transform:rotate(-4deg)}' : ''
    return `@media(min-aspect-ratio:${lower}/100) and (max-aspect-ratio:${lower + step}/100){.${state}{display:inline}${tilt}}`
  })
  .join('')
