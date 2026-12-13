import { palettes } from './palette.mjs'
import { busy, streaming } from './selectors.mjs'

const ink = palettes.dark
// T3 moves its frame from the host to the input when a drawer is attached.
// Keep the native overlap between the question card and the input.
const host = '[data-slot="composer-host"]'
const attached = ':has([data-composer-banner-surface="attached"],[data-chat-composer-top-drawer])'
const card = `${host}:not(${attached})`
const rim = `.dark ${busy} ${card}:not(:focus-within)::after`
const spark = `.dark ${streaming}>:last-child::after`

// Surfaces use T3 Code's color roles. CSS adds the touches specific to Yuzu.
export const shell = `@media (forced-colors:none){
.dark{--yuzu-accent:${ink.accent};--yuzu-page:${ink.canvas};--yuzu-ink:${ink.text};--yuzu-quiet:${ink.textMuted}}
.dark ::selection{background:color-mix(in srgb,var(--yuzu-accent) 26%,transparent)}
.dark .chat-markdown a{color:var(--yuzu-accent);text-underline-offset:.2em}
.dark .chat-markdown :not(pre)>code{background:${ink.surfaceRaised};border-radius:.32em;padding:.1em .3em}
.dark .chat-markdown blockquote{border-inline-start:2px solid var(--yuzu-accent);color:var(--yuzu-quiet)}
.dark .composer-tiptap{caret-color:var(--yuzu-accent)}
.dark [data-slot="composer-banner-attachment"]:has([data-chat-composer-top-drawer]){
  --chat-composer-drawer-inset:8px
}
.dark ${card}{
  position:relative;border-radius:18px;background:${ink.surface};box-shadow:0 5px 16px #08081033
}
.dark ${card}::after{
  content:"";position:absolute;inset:-1px;pointer-events:none;border-radius:inherit;
  border:1px solid ${ink.border};box-shadow:none
}
.dark ${card}:focus-within::after{inset:-2px;border:2px solid var(--yuzu-accent)}
.dark ${host}${attached} [data-chat-composer-main-surface]:focus-within::after{
  border:2px solid var(--yuzu-accent);box-shadow:none
}
${rim}{border-color:var(--yuzu-accent);opacity:.72}
${spark}{
  content:"";display:inline-block;width:.78em;aspect-ratio:1;margin-inline-start:.35em;
  vertical-align:middle;background:var(--yuzu-accent);
  clip-path:polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%)
}
}`

// Only the two indicators animate. Their shape and color stay fixed during a turn.
export const signals = `@media (forced-colors:none) and (prefers-reduced-motion:no-preference){
@keyframes yuzu-rim{0%,100%{opacity:.34}50%{opacity:.94}}
@keyframes yuzu-spark{0%,100%{opacity:.52;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
${rim}{animation:yuzu-rim 3.6s ease-in-out var(--yuzu-pulses,infinite)}
${spark}{animation:yuzu-spark 1.8s ease-in-out var(--yuzu-sparks,infinite)}
}`
