import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computePullDistance,
  resolvePullPhase,
  shouldTriggerRefresh,
} from './pullToRefreshPhysics'

describe('pullToRefreshPhysics', () => {
  it('零或上滑位移返回 0', () => {
    assert.equal(computePullDistance(0), 0)
    assert.equal(computePullDistance(-50), 0)
  })

  it('下拉施加平滑阻尼且不超过 maxPullPx', () => {
    const small = computePullDistance(50, 110)
    const huge = computePullDistance(2000, 110)
    assert.ok(small > 0 && small < 50)
    assert.ok(huge > small && huge <= 110)
  })

  it('四态状态机转换准确（idle / pulling / armed / refreshing）', () => {
    assert.deepEqual(resolvePullPhase({ pullDistancePx: 0 }), {
      state: 'idle',
      progress: 0,
      label: '',
    })
    assert.equal(resolvePullPhase({ pullDistancePx: 32, thresholdPx: 64 }).state, 'pulling')
    assert.equal(resolvePullPhase({ pullDistancePx: 32, thresholdPx: 64 }).progress, 0.5)
    assert.equal(resolvePullPhase({ pullDistancePx: 70, thresholdPx: 64 }).state, 'armed')
    assert.equal(resolvePullPhase({ pullDistancePx: 70, thresholdPx: 64 }).label, '松开立即刷新')
    assert.equal(resolvePullPhase({ pullDistancePx: 0, isRefreshing: true }).state, 'refreshing')
    assert.equal(resolvePullPhase({ pullDistancePx: 0, isRefreshing: true }).label, '正在同步数据…')
  })

  it('进度值始终封顶在 0..1 之间', () => {
    const p = resolvePullPhase({ pullDistancePx: 999, thresholdPx: 64 })
    assert.equal(p.progress, 1)
  })

  it('shouldTriggerRefresh 按阈值精准判定', () => {
    assert.equal(shouldTriggerRefresh(63.9, 64), false)
    assert.equal(shouldTriggerRefresh(64, 64), true)
    assert.equal(shouldTriggerRefresh(90, 64), true)
  })

  it('容忍 NaN 异常输入', () => {
    assert.equal(computePullDistance(Number.NaN), 0)
    assert.equal(shouldTriggerRefresh(Number.NaN), false)
    assert.equal(resolvePullPhase({ pullDistancePx: Number.NaN }).state, 'idle')
  })
})
