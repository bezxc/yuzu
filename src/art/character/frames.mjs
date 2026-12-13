// Shared clocks keep gestures aligned with the movements they depend on.
export const tiltPeriod = 9.3
export const sleepPeriod = 30

export const activeStates = ['awake', 'busy', 'happy']
export const states = ['bath', 'idle', ...activeStates]

// Each 180 × 468 strip fits by height, aligned left. Extra transparent width
// selects the pose via the SVG viewport ratio without scaling the drawing.
// The static strip reserves columns 0 and 1 for the bath and sleep.
// Place breakpoints halfway between ratios to tolerate fractional pixels.
const first = 50
const step = 10
const width = (ratio) => (ratio * 468) / 180
export const poseWidth = `calc(${width(first)}% + var(--capy-column) * ${width(step)}%)`

export const poseStyles = activeStates
  .map((state) => {
    const lower = first + (states.indexOf(state) - 0.5) * step
    return `@media(min-aspect-ratio:${lower}/100) and (max-aspect-ratio:${lower + step}/100){.${state}{display:inline}}`
  })
  .join('')
