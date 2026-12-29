import test from 'node:test'
import assert from 'node:assert/strict'
import { collectRuntimeDiagnostics, formatUptime } from './runtimeDiagnostics.js'

test('formatUptime 准确格式化秒/分/时/天', () => {
  assert.equal(formatUptime(42), '42s')
  assert.equal(formatUptime(125), '2m 5s')
  assert.equal(formatUptime(3660), '1h 1m')
  assert.equal(formatUptime(90060), '1d 1h 1m')
})

test('collectRuntimeDiagnostics 正确换算 MB 与堆使用率且不暴露敏感字段', () => {
  const snap = collectRuntimeDiagnostics({
    uptimeSec: 3600,
    memoryUsage: {
      rss: 100 * 1024 * 1024,
      heapTotal: 80 * 1024 * 1024,
      heapUsed: 40 * 1024 * 1024,
      external: 0,
      arrayBuffers: 0,
    },
    nodeVersion: 'v22.14.0',
    platform: 'linux',
    pid: 1234,
  })
  assert.equal(snap.uptimeFormatted, '1h 0m')
  assert.equal(snap.memoryRssMb, 100)
  assert.equal(snap.heapUsedMb, 40)
  assert.equal(snap.heapTotalMb, 80)
  assert.equal(snap.heapUsagePct, 50)
  assert.equal(snap.nodeVersion, 'v22.14.0')
})
