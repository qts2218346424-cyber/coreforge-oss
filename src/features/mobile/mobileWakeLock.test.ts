import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getWakeLockBannerMeta,
  isWakeLockSupported,
  reduceWakeLockPhase,
  shouldAutoReacquireWakeLock,
} from './mobileWakeLock.ts'

test('isWakeLockSupported 准确探测支持、不支持与空对象', () => {
  assert.equal(isWakeLockSupported({ wakeLock: { request: async () => ({}) } }), true)
  assert.equal(isWakeLockSupported({ wakeLock: {} }), false)
  assert.equal(isWakeLockSupported({}), false)
  assert.equal(isWakeLockSupported(null), false)
})

test('状态机正确处理 acquire_ok / acquire_fail / release 转换', () => {
  assert.equal(reduceWakeLockPhase('idle', 'acquire_ok'), 'active')
  assert.equal(reduceWakeLockPhase('idle', 'acquire_fail'), 'error')
  assert.equal(reduceWakeLockPhase('active', 'release'), 'idle')
  assert.equal(reduceWakeLockPhase('error', 'acquire_ok'), 'active')
})

test('unsupported 状态在非恢复事件下保持锁定', () => {
  assert.equal(reduceWakeLockPhase('idle', 'unsupported'), 'unsupported')
  assert.equal(reduceWakeLockPhase('unsupported', 'acquire_ok'), 'unsupported')
  assert.equal(reduceWakeLockPhase('unsupported', 'release'), 'unsupported')
})

test('getWakeLockBannerMeta 为 unsupported 禁用切换按钮', () => {
  const meta = getWakeLockBannerMeta('unsupported')
  assert.equal(meta.canToggle, false)
  assert.ok(meta.label.includes('不支持'))
})

test('active / idle / error 均允许切换且文案各异', () => {
  const active = getWakeLockBannerMeta('active')
  const idle = getWakeLockBannerMeta('idle')
  const err = getWakeLockBannerMeta('error')
  assert.equal(active.canToggle, true)
  assert.equal(idle.canToggle, true)
  assert.equal(err.canToggle, true)
  assert.notEqual(active.label, idle.label)
  assert.notEqual(idle.label, err.label)
})

test('页面切回 visible 且用户曾开启常亮时触发自动重获', () => {
  assert.equal(shouldAutoReacquireWakeLock(true, 'visible'), true)
})

test('页面隐藏或用户未开启时不触发自动重获', () => {
  assert.equal(shouldAutoReacquireWakeLock(true, 'hidden'), false)
  assert.equal(shouldAutoReacquireWakeLock(false, 'visible'), false)
  assert.equal(shouldAutoReacquireWakeLock(false, 'hidden'), false)
})
