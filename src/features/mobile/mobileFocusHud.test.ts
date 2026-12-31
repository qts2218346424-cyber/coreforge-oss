import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeFocusRingMetrics,
  formatFocusClock,
  resolveFocusModeTheme,
} from './mobileFocusHud'

describe('mobileFocusHud', () => {
  it('formatFocusClock 正确补零格式化分钟与秒数', () => {
    assert.deepEqual(formatFocusClock(1500), { minutes: '25', seconds: '00', display: '25:00' })
    assert.deepEqual(formatFocusClock(65), { minutes: '01', seconds: '05', display: '01:05' })
    assert.deepEqual(formatFocusClock(0), { minutes: '00', seconds: '00', display: '00:00' })
  })

  it('formatFocusClock 对负数与 NaN 安全归零', () => {
    assert.equal(formatFocusClock(-10).display, '00:00')
    assert.equal(formatFocusClock(Number.NaN).display, '00:00')
  })

  it('computeFocusRingMetrics 准确计算起点、半程、终点进度', () => {
    const start = computeFocusRingMetrics({ timeLeft: 1500, totalDuration: 1500, radius: 18 })
    assert.equal(start.progressPct, 0)
    assert.equal(start.strokeDashoffset, start.circumference)

    const mid = computeFocusRingMetrics({ timeLeft: 750, totalDuration: 1500, radius: 18 })
    assert.equal(mid.progressPct, 50)
    assert.ok(Math.abs(mid.strokeDashoffset - mid.circumference / 2) < 0.05)

    const done = computeFocusRingMetrics({ timeLeft: 0, totalDuration: 1500, radius: 18 })
    assert.equal(done.progressPct, 100)
    assert.equal(done.strokeDashoffset, 0)
  })

  it('totalDuration 为 0 时不会产生除零 NaN', () => {
    const res = computeFocusRingMetrics({ timeLeft: 100, totalDuration: 0 })
    assert.ok(Number.isFinite(res.progressPct))
    assert.ok(Number.isFinite(res.strokeDashoffset))
  })

  it('resolveFocusModeTheme 支持 focus / shortBreak / longBreak 及未知回退', () => {
    assert.equal(resolveFocusModeTheme('focus').label, '深度专注')
    assert.equal(resolveFocusModeTheme('shortBreak').label, '短休放松')
    assert.equal(resolveFocusModeTheme('longBreak').label, '长休恢复')
    assert.equal(resolveFocusModeTheme('unknown').label, '深度专注')
  })

  it('进度环数值在 timeLeft 越界时安全夹紧', () => {
    const over = computeFocusRingMetrics({ timeLeft: 9999, totalDuration: 1500 })
    assert.equal(over.progressPct, 0)
  })
})
