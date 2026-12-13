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

export const layout = `.dark ${head}{position:relative}
.dark ${head}::before,.dark ${head}::after{
  content:""!important;display:block;position:absolute;inset:auto 0 100%;margin:auto;pointer-events:none;user-select:none
}
.dark ${head}::before{
  width:100%;height:var(--capy-height);background:var(--capy-lake) center bottom / contain no-repeat
}
.dark ${head}::after{
  width:min(26.47%,calc(var(--capy-height) * .75));aspect-ratio:180/156;transform:translateY(-31.4%);
  background:var(--capy-cast) 0% 0% / 500% 100% no-repeat
}
.dark ${stack}:not(:has(h1,[data-chat-composer-top-drawer],[data-composer-banner-stack],[data-composer-shoulder-tab],[data-thread-queue],[data-chat-composer-dictation-pill],[data-chat-composer-mobile-collapsed="true"],[data-chat-composer-collapsed-controls],[data-composer-command-drawer])) {
  --capy-show:"";padding-top:calc(var(--capy-size) * .79)
}
.dark ${stack} ${form}{position:relative}
.dark ${stack} ${form}::before{
  content:var(--capy-show,none);position:absolute;bottom:calc(100% - var(--capy-size) * .0889);right:5%;z-index:12;
  width:var(--capy-size);aspect-ratio:180/156;pointer-events:none;user-select:none;
  --capy-column:1;
  background:var(--capy-cast) calc(var(--capy-column) * 25%) var(--capy-row,0%) / 500% 100% no-repeat;
  --capy-pose:yuzu-idle;transform-origin:50% 91%
}
.dark ${stack} ${form}:hover::before{--capy-column:4;--capy-pose:yuzu-happy}
.dark ${stack} ${form}:has(.composer-tiptap p:not(:empty)):not(:has(.composer-tiptap .is-editor-empty,.composer-tiptap p:only-child > br:only-child))::before{--capy-column:2;--capy-pose:yuzu-awake}
.dark ${busy} ${stack} ${form}::before{--capy-column:3!important;--capy-pose:yuzu-busy!important}`

// Clip the rotating gradient to the one-pixel border where supported.
// Older engines retain the two masks from Space Black.
const rim =
  ':root:has(.chat-markdown[data-streaming],.live-tool-shine) [data-slot="composer-host"]::after'
export const ring = `@media (prefers-reduced-motion:no-preference){
${rim}{will-change:transform}
@supports (background-clip:border-area){
  ${rim}{
    mask:none!important;padding:0!important;border:1px solid transparent!important;
    background-origin:border-box!important;background-clip:border-area!important
  }
}
}`

export const motion = `@media (prefers-reduced-motion:no-preference){
${nods}
@keyframes yuzu-dawn{from{opacity:0;translate:0 6px}}
@keyframes yuzu-rise{from{opacity:0;scale:.88 .78}70%{scale:1.02 1.03}}
.dark ${head}::before{animation:yuzu-dawn .65s ease-out}
.dark ${head}::after{background-image:var(--capy-bath);background-size:100% 100%;transform-origin:50% 65%;animation:yuzu-rise .55s ease-out}
.dark ${stack} ${form}::before{
  background-position-x:0%;background-size:${poseWidth} 300%;will-change:transform;
  transition:background-size 0s linear 140ms;
  animation:yuzu-rise .32s ease-out,var(--capy-pose) 420ms ease-in-out
}
}`

export const compact = `@media(max-height:750px){.dark{--capy-height:clamp(55px,calc(42vh - 165px),150px)}}
@media(max-height:555px){.dark ${head}::before,.dark ${head}::after{content:none!important}}
`
