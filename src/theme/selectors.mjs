export const head =
  ':is([data-chat-composer-stack] > div:first-child:not(:has([data-chat-composer-form])) h1,h1:has([data-draft-project-trigger]),h1:has(+ p [data-draft-project-trigger]))'
export const stack = '[data-chat-composer-stack]'
export const form = '[data-chat-composer-form]'
export const streaming = '.chat-markdown[data-streaming]:not([data-streaming="false"])'
export const active = `:is(${streaming},.live-tool-shine,[data-thread-now-line] [role="progressbar"],[data-chat-composer-form] button[type="button"] svg[viewBox="0 0 12 12"] > rect[width="8"][rx="1.5"])`
export const busy = ':is([data-chat-column],[data-chat-canvas]):has(' + active + ')'
