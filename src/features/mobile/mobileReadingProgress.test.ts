import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeMobileReadingProgress,
  formatReadingProgressLabel,
} from './mobileReadingProgress.ts'

test('短页面可滚距离不足阈值时保持隐藏', () => {
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: 80, viewportHeight: 800, documentHeight: 980 }),
    { visible: false, percent: 0 },
  )
})

test('位于顶部 12px 以内时隐藏进度条', () => {
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: 12, viewportHeight: 800, documentHeight: 2800 }),
    { visible: false, percent: 0 },
  )
})

test('滚过 12px 后显示进度条', () => {
  const res = computeMobileReadingProgress({
    scrollY: 200,
    viewportHeight: 800,
    documentHeight: 2800,
  })
  assert.equal(res.visible, true)
  assert.equal(res.percent, 10)
})

test('准确计算 50% 与 100% 阅读进度', () => {
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: 1000, viewportHeight: 800, documentHeight: 2800 }),
    { visible: true, percent: 50 },
  )
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: 2000, viewportHeight: 800, documentHeight: 2800 }),
    { visible: true, percent: 100 },
  )
})

test('越界或负数滚动安全钳位至 [0, 100]', () => {
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: -50, viewportHeight: 800, documentHeight: 2800 }),
    { visible: false, percent: 0 },
  )
  assert.deepEqual(
    computeMobileReadingProgress({ scrollY: 5000, viewportHeight: 800, documentHeight: 2800 }),
    { visible: true, percent: 100 },
  )
})

test('NaN 输入安全返回隐藏零进度', () => {
  assert.deepEqual(
    computeMobileReadingProgress({
      scrollY: Number.NaN,
      viewportHeight: Number.NaN,
      documentHeight: 2000,
    }),
    { visible: false, percent: 0 },
  )
})

test('formatReadingProgressLabel 正确取整与钳位', () => {
  assert.equal(formatReadingProgressLabel(33.6), '已读 34%')
  assert.equal(formatReadingProgressLabel(120), '已读 100%')
  assert.equal(formatReadingProgressLabel(-5), '已读 0%')
})
