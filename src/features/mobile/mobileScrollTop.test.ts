import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { computeScrollTopFabState } from './mobileScrollTop'

describe('mobileScrollTop', () => {
  it('未达到滚动阈值时隐藏按钮', () => {
    assert.deepEqual(
      computeScrollTopFabState({ scrollY: 120, scrollHeight: 2000, clientHeight: 800 }),
      { visible: false, readProgressPct: 10 }
    )
  })

  it('达到或超过阈值时显示按钮并计算阅读百分比', () => {
    assert.deepEqual(
      computeScrollTopFabState({ scrollY: 600, scrollHeight: 2000, clientHeight: 800 }),
      { visible: true, readProgressPct: 50 }
    )
  })

  it('滚动到底部时阅读进度为 100%', () => {
    assert.equal(
      computeScrollTopFabState({ scrollY: 1200, scrollHeight: 2000, clientHeight: 800 }).readProgressPct,
      100
    )
  })

  it('内容未超出视口时进度为 0 且不显示', () => {
    assert.deepEqual(
      computeScrollTopFabState({ scrollY: 0, scrollHeight: 600, clientHeight: 800 }),
      { visible: false, readProgressPct: 0 }
    )
  })

  it('scrollY 超过可滚动距离时夹紧至 100%', () => {
    assert.equal(
      computeScrollTopFabState({ scrollY: 5000, scrollHeight: 2000, clientHeight: 800 }).readProgressPct,
      100
    )
  })

  it('容忍负数与 NaN 输入', () => {
    assert.deepEqual(
      computeScrollTopFabState({ scrollY: Number.NaN, scrollHeight: -10, clientHeight: 800 }),
      { visible: false, readProgressPct: 0 }
    )
  })
})
