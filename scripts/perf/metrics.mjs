import { execFileSync } from 'node:child_process'

// RSS includes shared pages in each process. Sample after timing to keep ps out of the CPU interval.
export function residentMiB(processes) {
  if (!['darwin', 'linux'].includes(process.platform)) return null
  const ids = processes.map((p) => p.id)
  try {
    const output = execFileSync('ps', ['-o', 'rss=', '-p', ids.join(',')], { encoding: 'utf8' })
    const values = output.trim().split(/\s+/).map(Number)
    if (values.length === ids.length && values.every(Number.isFinite))
      return values.reduce((total, value) => total + value, 0) / 1024
  } catch {
    // A Chrome process may have exited between the snapshot and ps.
  }
  return null
}

export function measureDelta(start, end) {
  const seconds = (end.time - start.time) / 1000
  const before = new Map(start.processes.map((p) => [p.id, p]))
  const cpu = { browser: 0, renderer: 0, gpu: 0, other: 0 }
  for (const p of end.processes) {
    const old = before.get(p.id)
    if (!old || old.type !== p.type) continue
    const type = p.type.toLowerCase()
    const key = Object.hasOwn(cpu, type) ? type : 'other'
    cpu[key] += (100 * (p.cpuTime - old.cpuTime)) / seconds
  }
  const rate = (key) => (end.metrics[key] - start.metrics[key]) / seconds
  return {
    total: Object.values(cpu).reduce((sum, n) => sum + n, 0),
    render: cpu.renderer + cpu.gpu,
    ...cpu,
    main: 100 * rate('TaskDuration'),
    styles: rate('RecalcStyleCount'),
    styleMs: 1000 * rate('RecalcStyleDuration'),
    layouts: rate('LayoutCount'),
    layoutMs: 1000 * rate('LayoutDuration'),
    heapMiB: end.metrics.JSHeapUsedSize / 1024 ** 2,
  }
}

export function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return null
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
