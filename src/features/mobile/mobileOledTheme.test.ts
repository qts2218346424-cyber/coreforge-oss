import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOBILE_OLED_STORAGE_KEY,
  applyMobileOledDataset,
  describeMobileOledTheme,
  loadMobileOledEnabled,
  saveMobileOledEnabled,
  type StorageLike,
} from './mobileOledTheme.ts'

test('默认未写入时返回 false', () => {
  const map = new Map<string, string>()
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(loadMobileOledEnabled(store), false)
})

test('正常持久化读写 true 与 false', () => {
  const map = new Map<string, string>()
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(saveMobileOledEnabled(true, store), true)
  assert.equal(loadMobileOledEnabled(store), true)
  assert.equal(saveMobileOledEnabled(false, store), true)
  assert.equal(loadMobileOledEnabled(store), false)
})

test('非法存储字符串兜底返回 false', () => {
  const map = new Map<string, string>([[MOBILE_OLED_STORAGE_KEY, 'yes-invalid']])
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(loadMobileOledEnabled(store), false)
})

test('storage 抛出异常或为空时安全兜底', () => {
  const broken: StorageLike = {
    getItem: () => {
      throw new Error('denied')
    },
    setItem: () => {
      throw new Error('quota')
    },
  }
  assert.equal(loadMobileOledEnabled(broken), false)
  assert.equal(saveMobileOledEnabled(true, broken), false)
  assert.equal(loadMobileOledEnabled(null), false)
  assert.equal(saveMobileOledEnabled(true, null), false)
})

test('applyMobileOledDataset 正确写入与删除 data 属性', () => {
  const root: { dataset: Record<string, string | undefined> } = { dataset: {} }
  applyMobileOledDataset(true, root)
  assert.equal(root.dataset.mobileOled, 'true')
  applyMobileOledDataset(false, root)
  assert.equal(root.dataset.mobileOled, undefined)
})

test('applyMobileOledDataset 对 null root 安全不抛错', () => {
  assert.doesNotThrow(() => applyMobileOledDataset(true, null))
  assert.doesNotThrow(() => applyMobileOledDataset(false, null))
})

test('describeMobileOledTheme 根据开关返回对应文案', () => {
  const on = describeMobileOledTheme(true)
  const off = describeMobileOledTheme(false)
  assert.equal(on.enabled, true)
  assert.equal(off.enabled, false)
  assert.ok(on.label.includes('已开启'))
  assert.ok(off.description.includes('OLED'))
})
