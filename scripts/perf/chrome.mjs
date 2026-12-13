import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const chrome =
  process.env.CHROME_PATH ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : 'google-chrome')

// The DevTools pipe carries a sequence of null-delimited messages.
// Only one request is outstanding. Trace chunks can arrive after the end reply.
function protocol(child) {
  let id = 0
  let buffer = ''
  const input = child.stdio[4].setEncoding('utf8')[Symbol.asyncIterator]()
  return async (method, params = {}, sessionId, trace) => {
    child.stdio[3].write(JSON.stringify({ id: ++id, method, params, sessionId }) + '\0')
    let reply
    let tracing = Boolean(trace)
    while (!reply || tracing) {
      const end = buffer.indexOf('\0')
      if (end < 0) {
        const { value, done } = await input.next()
        if (done) throw Error('Chrome closed during ' + method)
        buffer += value
        continue
      }
      const message = JSON.parse(buffer.slice(0, end))
      buffer = buffer.slice(end + 1)
      if (message.id === id) {
        if (message.error) throw Error(message.error.message)
        reply = message
      }
      if (tracing && message.method === 'Tracing.dataCollected') trace(message.params.value)
      if (message.method === 'Tracing.tracingComplete') {
        if (message.params.dataLossOccurred) throw Error('Chrome lost trace events')
        tracing = false
      }
    }
    return reply.result
  }
}

// Trace separately. Enabling DevTools timeline events adds measurable overhead.
export async function traceFrames(send) {
  const counts = { draws: 0, drops: 0, paints: 0, paintMs: 0 }
  await send('Tracing.start', {
    categories: '-*,devtools.timeline,disabled-by-default-devtools.timeline.frame',
  })
  await wait(2000)
  await send('Tracing.end', {}, undefined, (events) => {
    for (const event of events) {
      if (event.name === 'DrawFrame') counts.draws++
      if (event.name === 'DroppedFrame') counts.drops++
      if (event.name === 'Paint' && event.ph === 'X') {
        counts.paints++
        counts.paintMs += event.dur / 1000
      }
    }
  })
  return counts
}

export async function withChrome(run) {
  const profile = mkdtempSync(join(tmpdir(), 'yuzu-bench-'))
  const child = spawn(
    chrome,
    [
      '--headless',
      '--remote-debugging-pipe',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--user-data-dir=' + profile,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  )
  const closed = once(child, 'close').catch(() => {})
  try {
    await once(child, 'spawn')
    const send = protocol(child)
    await run(send)
    await send('Browser.close')
  } finally {
    // A failed validation can leave unread DevTools events in the pipe.
    // Close it so Node can deliver "close" and report the original error.
    child.stdio[4]?.destroy()
    if (child.exitCode === null) child.kill()
    await closed
    rmSync(profile, { recursive: true, force: true, maxRetries: 3 })
  }
}
