import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSettingsNavItems,
  filterSettingsNavItems,
  resolveActiveSettingsNavIndex,
} from './mobileSettingsGroups.ts'

test('普通用户默认仅可见备考偏好与环境体检', () => {
  const items = buildSettingsNavItems({ isAdmin: false })
  assert.deepEqual(
    items.map((item) => item.id),
    ['student', 'doctor'],
  )
})

test('管理员可见系统底座分组', () => {
  const items = buildSettingsNavItems({ isAdmin: true })
  assert.deepEqual(
    items.map((item) => item.id),
    ['student', 'doctor', 'system'],
  )
  assert.equal(items[2]?.adminOnly, true)
})

test('OSS 平台启用跨端指南与管理员深度定制分组', () => {
  const userItems = buildSettingsNavItems({
    isAdmin: false,
    includeMobileGuide: true,
    includeDeveloper: true,
  })
  assert.deepEqual(
    userItems.map((item) => item.id),
    ['student', 'doctor', 'mobile'],
  )

  const adminItems = buildSettingsNavItems({
    isAdmin: true,
    includeMobileGuide: true,
    includeDeveloper: true,
  })
  assert.deepEqual(
    adminItems.map((item) => item.id),
    ['student', 'doctor', 'mobile', 'developer', 'system'],
  )
})

test('空关键词筛选返回全部项且不复用原数组引用', () => {
  const items = buildSettingsNavItems({ isAdmin: true })
  const filtered = filterSettingsNavItems(items, '   ')
  assert.deepEqual(filtered, items)
  assert.notEqual(filtered, items)
})

test('关键词忽略大小写匹配标签与关键字列表', () => {
  const items = buildSettingsNavItems({
    isAdmin: true,
    includeMobileGuide: true,
    includeDeveloper: true,
  })
  assert.deepEqual(
    filterSettingsNavItems(items, 'PWA').map((i) => i.id),
    ['mobile'],
  )
  assert.deepEqual(
    filterSettingsNavItems(items, '体检').map((i) => i.id),
    ['doctor'],
  )
  assert.deepEqual(
    filterSettingsNavItems(items, 'API').map((i) => i.id),
    ['developer'],
  )
})

test('无匹配关键词返回空数组', () => {
  const items = buildSettingsNavItems({ isAdmin: true })
  assert.deepEqual(filterSettingsNavItems(items, '不存在的设置项xyz'), [])
})

test('resolveActiveSettingsNavIndex 正确定位并在未命中时回退 0', () => {
  const items = buildSettingsNavItems({ isAdmin: true, includeMobileGuide: true })
  assert.equal(resolveActiveSettingsNavIndex(items, 'mobile'), 2)
  assert.equal(resolveActiveSettingsNavIndex(items, 'system'), 3)
  assert.equal(resolveActiveSettingsNavIndex(items, 'unknown'), 0)
})
