import { head, stack, form, busy } from './selectors.mjs'

// Separate names restart the same blink on every change of destination.
// An unregistered property switches rows discretely. The horizontal step
// lands at 140 ms, inside the shared closed-eye frame (103–172 ms).
const arrivals = { idle: [-3, 1.01], awake: [2, 1.06], busy: [-2, 1.04], happy: [5, 1.09] }
const nods = Object.entries(arrivals)
  .map(
    ([pose, [tilt, lift]]) => `
@keyframes yuzu-${pose}{
  0%,100%{--capy-row:0%;transform:none}
  17%,50%{--capy-row:50%}
  32%{--capy-row:100%;transform:scale(1.045,.89)}
  62%{--capy-row:0%;transform:rotate(${tilt}deg) scale(.98,${lift})}
}`,
  )
  .join('')

export const layout = `.dark ${head}{position:relative}
.dark ${head}::before,.dark ${head}::after{
  content:""!important;display:block;position:absolute;inset:auto 0 100%;margin:auto;pointer-events:none;user-select:none
}
.dark ${head}::before{
  width:100%;height:var(--capy-height);background:var(--capy-lake) center bottom / contain no-repeat
}
.dark ${head}::after{
  width:min(26.47%,calc(var(--capy-height) * .75));aspect-ratio:180/156;transform:translateY(-31.4%);
  background:var(--capy-cast) 0% 0% / 500% var(--capy-rows) no-repeat
}
.dark ${stack}:not(:has(h1,[data-chat-composer-top-drawer],[data-composer-banner-stack],[data-composer-shoulder-tab],[data-thread-queue],[data-chat-composer-dictation-pill],[data-chat-composer-mobile-collapsed="true"],[data-chat-composer-collapsed-controls],[data-composer-command-drawer])) {
  --capy-show:"";padding-top:calc(var(--capy-size) * .79)
}
.dark ${stack} ${form}{position:relative}
.dark ${stack} ${form}::before{
  content:var(--capy-show,none);position:absolute;bottom:calc(100% - var(--capy-size) * .0889);right:5%;z-index:12;
  width:var(--capy-size);aspect-ratio:180/156;pointer-events:none;user-select:none;
  background:var(--capy-cast) 25% var(--capy-row,0%) / 500% var(--capy-rows) no-repeat;
  --capy-pose:yuzu-idle;transform-origin:50% 91%
}
.dark ${stack} ${form}:hover::before{background-position-x:100%;--capy-pose:yuzu-happy}
.dark ${stack} ${form}:has(.composer-tiptap p:not(:empty)):not(:has(.composer-tiptap .is-editor-empty,.composer-tiptap p:only-child > br:only-child))::before{background-position-x:50%;--capy-pose:yuzu-awake}
.dark ${busy} ${stack} ${form}::before{background-position-x:75%!important;--capy-pose:yuzu-busy!important}`

export const motion = `@media (prefers-reduced-motion:no-preference){
${nods}
@keyframes yuzu-dawn{from{opacity:0;translate:0 6px}}
@keyframes yuzu-rise{from{opacity:0;scale:.88 .78}70%{scale:1.02 1.03}}
.dark ${head}::before{animation:yuzu-dawn .65s ease-out}
.dark ${head}::after{transform-origin:50% 65%;animation:yuzu-rise .55s ease-out}
.dark ${stack} ${form}::before{
  transition:background-position-x 0s linear 140ms;
  animation:yuzu-rise .32s ease-out,var(--capy-pose) 420ms ease-in-out
}
}`

export const compact = `@media(max-height:750px){.dark{--capy-height:clamp(55px,calc(42vh - 165px),150px)}}
@media(max-height:555px){.dark ${head}::before,.dark ${head}::after{content:none!important}}
`
