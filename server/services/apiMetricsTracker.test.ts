import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  ApiMetricsTracker,
  getApiMetricsSnapshot,
  normalizeApiRouteKey,
  recordApiRequest,
  resetApiMetrics,
} from './apiMetricsTracker.js'

describe('apiMetricsTracker', () => {
  beforeEach(() => {
    resetApiMetrics()
  })

  it('normalizeApiRouteKey 脱敏 query、hash、数字 ID、UUID 与长随机 Token 段', () => {
    assert.equal(
      normalizeApiRouteKey('get', '/api/books/12345/pages?token=secret#top'),
      'GET /api/books/:id/pages'
    )
    assert.equal(
      normalizeApiRouteKey('POST', '/api/sessions/550e8400-e29b-41d4-a716-446655440000/messages'),
      'POST /api/sessions/:id/messages'
    )
    assert.equal(
      normalizeApiRouteKey('DELETE', '/api/tokens/abcdef0123456789abcdef01/revoke/extra'),
      'DELETE /api/tokens/:id/revoke'
    )
    assert.equal(
      normalizeApiRouteKey('GET', '/api/a/b/c/d/e/f'),
      'GET /api/a/b/c'
    )
    assert.equal(
      normalizeApiRouteKey('TRACE', '/api/health'),
      'OTHER /api/health'
    )
  })

  it('准确按 2xx/3xx/4xx/5xx 分桶统计状态码', () => {
    const tracker = new ApiMetricsTracker()
    tracker.record({ method: 'GET', path: '/api/health', statusCode: 200, durationMs: 5 })
    tracker.record({ method: 'GET', path: '/api/old', statusCode: 304, durationMs: 3 })
    tracker.record({ method: 'GET', path: '/api/missing', statusCode: 404, durationMs: 2 })
    tracker.record({ method: 'POST', path: '/api/crash', statusCode: 500, durationMs: 40 })

    const snap = tracker.snapshot()
    assert.equal(snap.totalRequests, 4)
    assert.deepEqual(snap.statusBuckets, { s2xx: 1, s3xx: 1, s4xx: 1, s5xx: 1 })
  })

  it('正确计算平均耗时与 P95 耗时', () => {
    const tracker = new ApiMetricsTracker()
    for (let i = 1; i <= 20; i += 1) {
      tracker.record({ method: 'GET', path: '/api/items', statusCode: 200, durationMs: i * 10 })
    }
    const snap = tracker.snapshot()
    assert.equal(snap.sampleWindowSize, 20)
    assert.equal(snap.avgDurationMs, 105)
    assert.equal(snap.p95DurationMs, 190)
  })

  it('滑动窗口上限控制生效，防止样本数组无限增长', () => {
    const tracker = new ApiMetricsTracker({ maxLatencySamples: 10 })
    for (let i = 1; i <= 25; i += 1) {
      tracker.record({ method: 'GET', path: '/api/ping', statusCode: 200, durationMs: i })
    }
    const snap = tracker.snapshot()
    assert.equal(snap.totalRequests, 25)
    assert.equal(snap.sampleWindowSize, 10)
    // 最近 10 个样本应为 16..25，平均值 20.5
    assert.equal(snap.avgDurationMs, 20.5)
  })

  it('路由数超过上限时聚合到 OTHER 并按请求数降序返回 Top 端点', () => {
    const tracker = new ApiMetricsTracker({ maxRoutes: 5 })
    tracker.record({ method: 'GET', path: '/api/r1', statusCode: 200, durationMs: 10 })
    tracker.record({ method: 'GET', path: '/api/r1', statusCode: 500, durationMs: 30 })
    tracker.record({ method: 'GET', path: '/api/r1', statusCode: 200, durationMs: 20 })
    for (let i = 2; i <= 8; i += 1) {
      tracker.record({ method: 'GET', path: `/api/r${i}`, statusCode: 200, durationMs: 5 })
    }

    const snap = tracker.snapshot(3)
    assert.equal(snap.topEndpoints.length, 3)
    assert.equal(snap.topEndpoints[0].route, 'GET /api/r1')
    assert.equal(snap.topEndpoints[0].count, 3)
    assert.equal(snap.topEndpoints[0].avgDurationMs, 20)
    assert.equal(snap.topEndpoints[0].errorCount, 1)
    assert.equal(snap.topEndpoints[1].route, 'OTHER')
    assert.equal(snap.topEndpoints[1].count, 3)
  })

  it('单例 recordApiRequest / getApiMetricsSnapshot / resetApiMetrics 正常联动', () => {
    recordApiRequest({ method: 'GET', path: '/api/study/stats', statusCode: 200, durationMs: 12 })
    assert.equal(getApiMetricsSnapshot().totalRequests, 1)
    resetApiMetrics()
    const empty = getApiMetricsSnapshot()
    assert.equal(empty.totalRequests, 0)
    assert.equal(empty.avgDurationMs, 0)
    assert.equal(empty.p95DurationMs, 0)
    assert.deepEqual(empty.topEndpoints, [])
  })
})
