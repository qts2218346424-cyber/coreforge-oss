export interface RuntimeDiagnosticsSnapshot {
  uptimeSeconds: number
  uptimeFormatted: string
  memoryRssMb: number
  heapUsedMb: number
  heapTotalMb: number
  heapUsagePct: number
  nodeVersion: string
  platform: string
  pid: number
}

function toMb(bytes: number): number {
  if (!Number.isFinite(bytes) || bytes < 0) return 0
  return Math.round((bytes / (1024 * 1024)) * 10) / 10
}

export function formatUptime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0))
  const days = Math.floor(safe / 86400)
  const hours = Math.floor((safe % 86400) / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${secs}s`
  return `${secs}s`
}

export function collectRuntimeDiagnostics(input?: {
  uptimeSec?: number
  memoryUsage?: NodeJS.MemoryUsage
  nodeVersion?: string
  platform?: string
  pid?: number
}): RuntimeDiagnosticsSnapshot {
  const uptimeSeconds = Math.max(0, Math.floor(input?.uptimeSec ?? process.uptime()))
  const mem = input?.memoryUsage ?? process.memoryUsage()
  const heapUsedMb = toMb(mem.heapUsed)
  const heapTotalMb = toMb(mem.heapTotal)
  const heapUsagePct =
    heapTotalMb > 0 ? Math.max(0, Math.min(100, Math.round((heapUsedMb / heapTotalMb) * 100))) : 0

  return {
    uptimeSeconds,
    uptimeFormatted: formatUptime(uptimeSeconds),
    memoryRssMb: toMb(mem.rss),
    heapUsedMb,
    heapTotalMb,
    heapUsagePct,
    nodeVersion: input?.nodeVersion ?? process.version,
    platform: input?.platform ?? process.platform,
    pid: input?.pid ?? process.pid,
  }
}
