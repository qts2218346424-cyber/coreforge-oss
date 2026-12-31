import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOBILE_MOTION_PREF_KEY,
  applyMobileMotionDataset,
  describeMobileMotionPref,
  loadMobileMotionPref,
  resolveReducedMotion,
  saveMobileMotionPref,
  type StorageLike,
} from './mobileMotionPrefs.ts'

test('system 模式跟随系统 prefers-reduced-motion', () => {
  assert.equal(resolveReducedMotion('system', true), true)
  assert.equal(resolveReducedMotion('system', false), false)
})

test('reduced 模式强制返回 true', () => {
  assert.equal(resolveReducedMotion('reduced', false), true)
  assert.equal(resolveReducedMotion('reduced', true), true)
})

test('full 模式强制返回 false', () => {
  assert.equal(resolveReducedMotion('full', true), false)
  assert.equal(resolveReducedMotion('full', false), false)
})

test('storage 正常读写三态偏好', () => {
  const map = new Map<string, string>()
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(loadMobileMotionPref(store), 'system')
  assert.equal(saveMobileMotionPref('reduced', store), true)
  assert.equal(loadMobileMotionPref(store), 'reduced')
  assert.equal(saveMobileMotionPref('full', store), true)
  assert.equal(loadMobileMotionPref(store), 'full')
})

test('非法存储值回退 system 且异常安全兜底', () => {
  const map = new Map<string, string>([[MOBILE_MOTION_PREF_KEY, 'turbo']])
  const badVal: StorageLike = { getItem: (k) => map.get(k) ?? null, setItem: () => {} }
  assert.equal(loadMobileMotionPref(badVal), 'system')

  const broken: StorageLike = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota')
    },
  }
  assert.equal(loadMobileMotionPref(broken), 'system')
  assert.equal(saveMobileMotionPref('reduced', broken), false)
  assert.equal(loadMobileMotionPref(null), 'system')
})

test('applyMobileMotionDataset 正确写入与移除属性', () => {
  const root: { dataset: Record<string, string | undefined> } = { dataset: {} }
  applyMobileMotionDataset(true, root)
  assert.equal(root.dataset.mobileReducedMotion, 'true')
  applyMobileMotionDataset(false, root)
  assert.equal(root.dataset.mobileReducedMotion, undefined)
  assert.doesNotThrow(() => applyMobileMotionDataset(true, null))
})

test('describeMobileMotionPref 返回准确的中文说明', () => {
  assert.ok(describeMobileMotionPref('reduced', true).includes('省电'))
  assert.ok(describeMobileMotionPref('full', false).includes('完整'))
  assert.ok(describeMobileMotionPref('system', true).includes('减弱动效'))
  assert.ok(describeMobileMotionPref('system', false).includes('流畅'))
})
