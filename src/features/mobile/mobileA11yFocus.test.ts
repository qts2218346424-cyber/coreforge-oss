import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOBILE_FOCUSABLE_SELECTOR,
  computeNextFocusIndex,
  shouldWrapFocus,
} from './mobileA11yFocus.ts'

test('空元素列表返回 -1 且不触发回绕', () => {
  assert.equal(computeNextFocusIndex(0, 0, false), -1)
  assert.equal(computeNextFocusIndex(-1, 0, true), -1)
  assert.equal(shouldWrapFocus(0, 0, false), false)
})

test('正向 Tab 递增并在末项回绕至首项', () => {
  assert.equal(computeNextFocusIndex(0, 4, false), 1)
  assert.equal(computeNextFocusIndex(2, 4, false), 3)
  assert.equal(computeNextFocusIndex(3, 4, false), 0)
})

test('反向 Shift+Tab 递减并在首项回绕至末项', () => {
  assert.equal(computeNextFocusIndex(3, 4, true), 2)
  assert.equal(computeNextFocusIndex(1, 4, true), 0)
  assert.equal(computeNextFocusIndex(0, 4, true), 3)
})

test('未聚焦状态 -1 根据方向落到首项或末项', () => {
  assert.equal(computeNextFocusIndex(-1, 5, false), 0)
  assert.equal(computeNextFocusIndex(-1, 5, true), 4)
})

test('越界索引安全重置到首项或末项', () => {
  assert.equal(computeNextFocusIndex(10, 3, false), 0)
  assert.equal(computeNextFocusIndex(10, 3, true), 2)
})

test('shouldWrapFocus 准确识别首尾回绕边界', () => {
  assert.equal(shouldWrapFocus(0, 3, true), true)
  assert.equal(shouldWrapFocus(0, 3, false), false)
  assert.equal(shouldWrapFocus(2, 3, false), true)
  assert.equal(shouldWrapFocus(2, 3, true), false)
})

test('MOBILE_FOCUSABLE_SELECTOR 包含常见交互元素且排除 disabled 与 -1', () => {
  assert.ok(MOBILE_FOCUSABLE_SELECTOR.includes('button:not([disabled])'))
  assert.ok(MOBILE_FOCUSABLE_SELECTOR.includes('input:not([disabled])'))
  assert.ok(MOBILE_FOCUSABLE_SELECTOR.includes('[tabindex]:not([tabindex="-1"])'))
})
