import { poseWidth } from '../art/character/frames.mjs'
import { head, stack, form, busy } from './selectors.mjs'

// Changing the animation name restarts the blink, even mid-gesture. Skew
// around the paws so a sideways lean keeps both paws on the composer.
const arrivals = {
  idle: {
    dip: 'scale(1.04,.88)',
    settle: '67%{--capy-row:0%;transform:skewX(3deg) scale(1.02,.96)}',
  },
  awake: { dip: 'scale(1.03,.92)', settle: '59%{--capy-row:0%;transform:scale(.97,1.08)}' },
  busy: {
    dip: 'scale(1.04,.9)',
    settle: '69%{--capy-row:0%;transform:scale(.99,1.04)}82%{transform:scale(1,.98)}',
  },
  happy: {
    dip: 'skewX(3deg) scale(1.05,.88)',
    settle: '60%{--capy-row:0%;transform:skewX(-6deg) scale(.97,1.08)}82%{transform:skewX(2deg)}',
  },
}
// The unregistered row property changes discretely. The pose switches at
// 140 ms, inside the shared closed-eye frame (103–172 ms for every arrival).
const nods = Object.entries(arrivals)
  .map(
    ([pose, { dip, settle }]) => `
@keyframes yuzu-${pose}{
  0%,100%{--capy-row:0%;transform:none}
  17%,50%{--capy-row:50%}
  32%{--capy-row:100%;transform:${dip}}
  ${settle}
}`,
  )
  .join('')

// The same still frames serve reduced motion, Off and the end of each Auto pose.
const stillLake =
  'background:var(--capy-still-effects) center bottom / contain no-repeat,var(--capy-lake) center bottom / contain no-repeat'
const stillBath = `width:min(26.47%,calc(var(--capy-height) * .75));aspect-ratio:180/156;transform:translateY(-31.4%);
  background:var(--capy-still-cast) 0% 0% / 500% 100% no-repeat`
const stillChat =
  'background:var(--capy-still-cast) calc(var(--capy-column) * 25%) 0% / 500% 100% no-repeat'

export const layout = `.dark ${head}{position:relative}
.dark ${head}::before,.dark ${head}::after{
  content:""!important;display:block;position:absolute;inset:auto 0 100%;margin:auto;pointer-events:none;user-select:none
}
.dark ${head}::before{
  width:100%;height:var(--capy-height);${stillLake}
}
.dark ${head}::after{
  ${stillBath}
}
.dark ${stack}:not(:has(h1,[data-chat-composer-top-drawer],[data-composer-banner-stack],[data-composer-shoulder-tab],[data-thread-queue],[data-chat-composer-dictation-pill],[data-chat-composer-mobile-collapsed="true"],[data-chat-composer-collapsed-controls],[data-composer-command-drawer])) {
  --capy-show:"";padding-top:calc(var(--capy-size) * .79)
}
.dark ${stack} ${form}{position:relative}
.dark ${stack} ${form}::before{
  content:var(--capy-show,none);position:absolute;bottom:calc(100% - var(--capy-size) * .0889);right:5%;z-index:12;
  width:var(--capy-size);aspect-ratio:180/156;pointer-events:none;user-select:none;
  --capy-column:1;--capy-active:var(--capy-idle);
  ${stillChat};
  --capy-pose:yuzu-idle;--capy-rest:yuzu-rest-idle;transform-origin:50% 91%
}
.dark ${stack} ${form}:hover::before{--capy-active:var(--capy-cast);--capy-column:4;--capy-pose:yuzu-happy;--capy-rest:yuzu-rest-happy}
.dark ${stack} ${form}:has(.composer-tiptap p:not(:empty)):not(:has(.composer-tiptap .is-editor-empty,.composer-tiptap p:only-child > br:only-child))::before{--capy-active:var(--capy-cast);--capy-column:2;--capy-pose:yuzu-awake;--capy-rest:yuzu-rest-awake}
.dark ${busy} ${stack} ${form}::before{--capy-active:var(--capy-cast);--capy-column:3!important;--capy-pose:yuzu-busy!important;--capy-rest:yuzu-rest-busy!important}`

// Yuzu starts at (250, 35) in the 680 x 240 scene. Keep the 65% pivot of
// the original rise while scaling just his background, leaving the water still.
// Percentage background positions are relative to the space left by the image.
function bathFrame(x = 1, y = 1) {
  const height = 156 * y
  const top = 35 + (156 - height) * 0.65
  const percent = (ratio) => Number((ratio * 100).toFixed(5)) + '%'
  return `background-size:${percent((180 * x) / 680)} ${percent(height / 240)},100% 100%;background-position:center ${percent(top / (240 - height))},center`
}

export const motion = `@media (prefers-reduced-motion:no-preference){
${nods}
@keyframes yuzu-dawn{from{opacity:0;translate:0 6px}}
@keyframes yuzu-rise{from{opacity:0;scale:.88 .78}70%{scale:1.02 1.03}}
@keyframes yuzu-bathe{
  from{${bathFrame(0.88, 0.78)}}
  70%{${bathFrame(1.02, 1.03)}}
}
.dark ${head}::before,.dark ${head}::after{
  width:min(100%,calc(var(--capy-height) * 680 / 240));height:auto;aspect-ratio:680/240;
  transform:none;animation:yuzu-dawn .65s ease-out
}
.dark ${head}::before{background:var(--capy-lake) center / 100% 100% no-repeat}
.dark ${head}::after{
  background-image:var(--capy-bath),var(--capy-effects);background-repeat:no-repeat;${bathFrame()};
  will-change:transform;animation:yuzu-dawn .65s ease-out,yuzu-bathe .55s ease-out
}
.dark ${stack} ${form}::before{
  background-image:var(--capy-active);background-position:0% var(--capy-row,0%);background-size:${poseWidth} 300%;will-change:transform;
  transition:background-size 0s linear 140ms,background-image 0s linear 140ms;
  animation:yuzu-rise .32s ease-out,var(--capy-pose) 420ms ease-in-out
}
}`

// A delayed zero-duration animation needs no per-frame timer. Changing its
// name drops the still frame immediately and starts a fresh delay for that pose.
// Set both bath endpoints to prevent Chrome from repeating the single still
// image to match the two live background layers during interpolation.
// Transition the source and column together so waking from a static strip
// keeps the previous pose until the closed-eye frame, just like live switches.
const restFrames = Object.keys(arrivals)
  .map((pose) => `@keyframes yuzu-rest-${pose}{to{${stillChat};will-change:auto}}`)
  .join('\n')
export const rest = `@media (prefers-reduced-motion:no-preference){
${restFrames}
@keyframes yuzu-rest-lake{0%,100%{${stillLake}}}
@keyframes yuzu-rest-bath{0%,100%{${stillBath};will-change:auto}}
.dark ${head}::before{animation:yuzu-dawn .65s ease-out,yuzu-rest-lake 0s 12s forwards}
.dark ${head}::after{animation:yuzu-dawn .65s ease-out,yuzu-bathe .55s ease-out,yuzu-rest-bath 0s 12s forwards}
.dark ${stack} ${form}::before{
  transition:--capy-column 0s linear 140ms allow-discrete,--capy-active 0s linear 140ms allow-discrete;
  animation:yuzu-rise .32s ease-out,var(--capy-pose) 420ms ease-in-out,var(--capy-rest) 0s 12s forwards
}
.dark{--yuzu-pulses:3;--yuzu-sparks:6}
}`

export const compact = `@media(max-height:750px){.dark{--capy-height:clamp(55px,calc(42vh - 165px),150px)}}
@media(max-height:555px){.dark ${head}::before,.dark ${head}::after{content:none!important}}
`
