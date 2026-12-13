export const states = ['bath', 'idle', 'awake', 'busy', 'happy']

// A 180 × 468 strip fits by height, aligned left. Extra transparent width
// selects the pose via the SVG viewport ratio without scaling the drawing.
// Use ratios 0.5, 0.6, … and place breakpoints halfway between them so
// fractional pixels and browser zoom don't change the selected pose.
const first = 50
const step = 10
const width = (ratio) => (ratio * 468) / 180
export const bathWidth = width(first) + '%'
export const poseWidth = `calc(${bathWidth} + var(--capy-column) * ${width(step)}%)`

export const poseStyles = states
  .map((state, index) => {
    const lower = first + index * step - step / 2
    const tilt = state === 'idle' ? '#half{transform:rotate(-4deg)}' : ''
    return `@media(min-aspect-ratio:${lower}/100) and (max-aspect-ratio:${lower + step}/100){.${state}{display:inline}${tilt}}`
  })
  .join('')
