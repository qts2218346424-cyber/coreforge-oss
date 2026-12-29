export interface ApiStatusBuckets {
  s2xx: number
  s3xx: number
  s4xx: number
  s5xx: number
}

export interface ApiEndpointMetric {
  route: string
  count: number
  avgDurationMs: number
  errorCount: number
}

export interface ApiMetricsSnapshot {
  totalRequests: number
  statusBuckets: ApiStatusBuckets
  avgDurationMs: number
  p95DurationMs: number
  sampleWindowSize: number
  topEndpoints: ApiEndpointMetric[]
}

export interface RecordApiRequestInput {
  method: string
  path: string
  statusCode: number
  durationMs: number
}

interface RouteAccumulator {
  count: number
  totalDurationMs: number
  errorCount: number
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const NUMERIC_ID_REGEX = /^\d+$/
const LONG_TOKEN_REGEX = /^[0-9a-fA-F]{16,}$/
const MIXED_LONG_ID_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9_-]{16,}$/
const VALID_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'])

function sanitizeSegment(segment: string): string {
  const trimmed = segment.trim()
  if (!trimmed) return ''
  if (
    NUMERIC_ID_REGEX.test(trimmed) ||
    UUID_REGEX.test(trimmed) ||
    LONG_TOKEN_REGEX.test(trimmed) ||
    MIXED_LONG_ID_REGEX.test(trimmed)
  ) {
    return ':id'
  }
  return trimmed.slice(0, 40)
}

/**
 * 归一化并脱敏 API 路由键：
 * 1. 移除 query string 与 hash 锚点；
 * 2. 最多保留前 4 段路径；
 * 3. 将纯数字 ID、UUID 及长随机令牌段替换为 `:id`，避免记录任何 PII/Token。
 */
export function normalizeApiRouteKey(method: string, rawPath: string): string {
  const upper = String(method || 'GET').trim().toUpperCase()
  const safeMethod = VALID_METHODS.has(upper) ? upper : 'OTHER'
  const withoutFragment = String(rawPath || '/').split('#')[0] || '/'
  const withoutQuery = withoutFragment.split('?')[0] || '/'
  const segments = withoutQuery
    .split('/')
    .map(sanitizeSegment)
    .filter(Boolean)
    .slice(0, 4)
  const normalizedPath = segments.length > 0 ? `/${segments.join('/')}` : '/'
  return `${safeMethod} ${normalizedPath}`
}

function roundMs(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  return Math.round(value * 10) / 10
}

export class ApiMetricsTracker {
  private readonly maxLatencySamples: number
  private readonly maxRoutes: number
  private totalRequests = 0
  private statusBuckets: ApiStatusBuckets = { s2xx: 0, s3xx: 0, s4xx: 0, s5xx: 0 }
  private latencySamples: number[] = []
  private routeStats = new Map<string, RouteAccumulator>()

  constructor(options?: { maxLatencySamples?: number; maxRoutes?: number }) {
    this.maxLatencySamples = Math.max(10, Math.floor(options?.maxLatencySamples ?? 500))
    this.maxRoutes = Math.max(5, Math.floor(options?.maxRoutes ?? 120))
  }

  record(input: RecordApiRequestInput): void {
    const safeStatus = Number.isFinite(input.statusCode) ? Math.floor(input.statusCode) : 0
    const safeDuration = Number.isFinite(input.durationMs) ? Math.max(0, input.durationMs) : 0

    this.totalRequests += 1
    if (safeStatus >= 200 && safeStatus < 300) {
      this.statusBuckets.s2xx += 1
    } else if (safeStatus >= 300 && safeStatus < 400) {
      this.statusBuckets.s3xx += 1
    } else if (safeStatus >= 400 && safeStatus < 500) {
      this.statusBuckets.s4xx += 1
    } else if (safeStatus >= 500 && safeStatus < 600) {
      this.statusBuckets.s5xx += 1
    }

    this.latencySamples.push(safeDuration)
    if (this.latencySamples.length > this.maxLatencySamples) {
      this.latencySamples.shift()
    }

    let routeKey = normalizeApiRouteKey(input.method, input.path)
    if (!this.routeStats.has(routeKey) && this.routeStats.size >= this.maxRoutes) {
      routeKey = 'OTHER'
    }
    const existing = this.routeStats.get(routeKey) ?? {
      count: 0,
      totalDurationMs: 0,
      errorCount: 0,
    }
    existing.count += 1
    existing.totalDurationMs += safeDuration
    if (safeStatus >= 400) {
      existing.errorCount += 1
    }
    this.routeStats.set(routeKey, existing)
  }

  snapshot(topN = 5): ApiMetricsSnapshot {
    const safeTopN = Math.max(1, Math.min(20, Math.floor(topN) || 5))
    const sampleWindowSize = this.latencySamples.length

    let avgDurationMs = 0
    let p95DurationMs = 0
    if (sampleWindowSize > 0) {
      const sum = this.latencySamples.reduce((acc, v) => acc + v, 0)
      avgDurationMs = roundMs(sum / sampleWindowSize)
      const sorted = [...this.latencySamples].sort((a, b) => a - b)
      const p95Idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1)
      p95DurationMs = roundMs(sorted[Math.max(0, p95Idx)])
    }

    const topEndpoints: ApiEndpointMetric[] = Array.from(this.routeStats.entries())
      .map(([route, acc]) => ({
        route,
        count: acc.count,
        avgDurationMs: acc.count > 0 ? roundMs(acc.totalDurationMs / acc.count) : 0,
        errorCount: acc.errorCount,
      }))
      .sort((a, b) => b.count - a.count || b.avgDurationMs - a.avgDurationMs)
      .slice(0, safeTopN)

    return {
      totalRequests: this.totalRequests,
      statusBuckets: { ...this.statusBuckets },
      avgDurationMs,
      p95DurationMs,
      sampleWindowSize,
      topEndpoints,
    }
  }

  reset(): void {
    this.totalRequests = 0
    this.statusBuckets = { s2xx: 0, s3xx: 0, s4xx: 0, s5xx: 0 }
    this.latencySamples = []
    this.routeStats.clear()
  }
}

const defaultTracker = new ApiMetricsTracker()

export function recordApiRequest(input: RecordApiRequestInput): void {
  defaultTracker.record(input)
}

export function getApiMetricsSnapshot(topN = 5): ApiMetricsSnapshot {
  return defaultTracker.snapshot(topN)
}

export function resetApiMetrics(): void {
  defaultTracker.reset()
}
