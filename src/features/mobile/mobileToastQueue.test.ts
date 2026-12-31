import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  enqueueMobileToast,
  pruneExpiredToasts,
  resolveHapticPatternMs,
  triggerSafeHaptic,
} from './mobileToastQueue'

describe('mobileToastQueue', () => {
  it('resolveHapticPatternMs 返回五种触觉反馈波形', () => {
    assert.equal(resolveHapticPatternMs('light'), 12)
    assert.equal(resolveHapticPatternMs('medium'), 24)
    assert.deepEqual(resolveHapticPatternMs('success'), [14, 36, 18])
    assert.deepEqual(resolveHapticPatternMs('warning'), [24, 40, 24])
    assert.deepEqual(resolveHapticPatternMs('error'), [36, 40, 36, 40, 20])
  })

  it('enqueueMobileToast 按 maxVisible 裁剪超出条目', () => {
    const t1 = { id: '1', message: 'A', tone: 'info' as const, durationMs: 2500, createdAt: 1000 }
    const t2 = { id: '2', message: 'B', tone: 'success' as const, durationMs: 2500, createdAt: 2000 }
    const t3 = { id: '3', message: 'C', tone: 'warning' as const, durationMs: 2500, createdAt: 3000 }
    const q = enqueueMobileToast(enqueueMobileToast([t1], t2, 2), t3, 2)
    assert.equal(q.length, 2)
    assert.deepEqual(q.map((x) => x.id), ['2', '3'])
  })

  it('1.5s 内同文案消息去重刷新不堆叠', () => {
    const t1 = { id: '1', message: '已保存笔记', tone: 'success' as const, durationMs: 2000, createdAt: 1000 }
    const t2 = { id: '2', message: '已保存笔记', tone: 'success' as const, durationMs: 2000, createdAt: 1800 }
    const q = enqueueMobileToast([t1], t2, 2)
    assert.equal(q.length, 1)
    assert.equal(q[0].id, '2')
  })

  it('空白消息被忽略不入队', () => {
    const t = { id: '1', message: '   ', tone: 'info' as const, durationMs: 2000, createdAt: 1000 }
    assert.equal(enqueueMobileToast([], t).length, 0)
  })

  it('pruneExpiredToasts 准确清理已过期条目', () => {
    const items = [
      { id: '1', message: 'A', tone: 'info' as const, durationMs: 1000, createdAt: 1000 },
      { id: '2', message: 'B', tone: 'success' as const, durationMs: 3000, createdAt: 1000 },
    ]
    const alive = pruneExpiredToasts(items, 2500)
    assert.deepEqual(alive.map((x) => x.id), ['2'])
  })

  it('triggerSafeHaptic 在关闭或不支持环境下安全返回 false 不抛错', () => {
    assert.equal(triggerSafeHaptic('light', false), false)
    assert.equal(typeof triggerSafeHaptic('success', true), 'boolean')
  })
})
