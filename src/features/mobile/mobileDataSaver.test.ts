import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOBILE_DATA_SAVER_KEY,
  applyMobileDataSaverDataset,
  loadMobileDataSaverPref,
  resolveEffectiveDataSaver,
  saveMobileDataSaverPref,
  shouldDeferHeavyMedia,
  type StorageLike,
} from './mobileDataSaver.ts'

test('on 与 off 强制覆盖网络提示', () => {
  assert.equal(resolveEffectiveDataSaver('on', { effectiveType: '4g', saveData: false }), true)
  assert.equal(resolveEffectiveDataSaver('off', { effectiveType: '2g', saveData: true }), false)
})

test('auto 模式下响应 saveData 与 2g / slow-2g', () => {
  assert.equal(resolveEffectiveDataSaver('auto', { saveData: true }), true)
  assert.equal(resolveEffectiveDataSaver('auto', { effectiveType: '2g' }), true)
  assert.equal(resolveEffectiveDataSaver('auto', { effectiveType: 'slow-2g' }), true)
})

test('auto 模式在 4g 且未开 saveData 时返回 false', () => {
  assert.equal(resolveEffectiveDataSaver('auto', { effectiveType: '4g', saveData: false }), false)
  assert.equal(resolveEffectiveDataSaver('auto'), false)
})

test('shouldDeferHeavyMedia 准确判定阈值边界', () => {
  assert.equal(shouldDeferHeavyMedia(false, 2048), false)
  assert.equal(shouldDeferHeavyMedia(true, 511), false)
  assert.equal(shouldDeferHeavyMedia(true, 512), true)
  assert.equal(shouldDeferHeavyMedia(true, 1024, 256), true)
  assert.equal(shouldDeferHeavyMedia(true, -10), false)
})

test('storage 正常读写三态偏好', () => {
  const map = new Map<string, string>()
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(loadMobileDataSaverPref(store), 'auto')
  assert.equal(saveMobileDataSaverPref('on', store), true)
  assert.equal(loadMobileDataSaverPref(store), 'on')
  assert.equal(saveMobileDataSaverPref('off', store), true)
  assert.equal(loadMobileDataSaverPref(store), 'off')
})

test('非法存储值回退至 auto 且异常安全兜底', () => {
  const map = new Map<string, string>([[MOBILE_DATA_SAVER_KEY, 'invalid']])
  const badVal: StorageLike = { getItem: (k) => map.get(k) ?? null, setItem: () => {} }
  assert.equal(loadMobileDataSaverPref(badVal), 'auto')

  const broken: StorageLike = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota')
    },
  }
  assert.equal(loadMobileDataSaverPref(broken), 'auto')
  assert.equal(saveMobileDataSaverPref('on', broken), false)
  assert.equal(loadMobileDataSaverPref(null), 'auto')
})

test('applyMobileDataSaverDataset 正确同步与清除属性', () => {
  const root: { dataset: Record<string, string | undefined> } = { dataset: {} }
  applyMobileDataSaverDataset(true, root)
  assert.equal(root.dataset.mobileDataSaver, 'true')
  applyMobileDataSaverDataset(false, root)
  assert.equal(root.dataset.mobileDataSaver, undefined)
  assert.doesNotThrow(() => applyMobileDataSaverDataset(true, null))
})
