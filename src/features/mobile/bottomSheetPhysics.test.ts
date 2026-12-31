import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeBackdropOpacity,
  computeSheetDragOffset,
  shouldDismissBottomSheet,
} from './bottomSheetPhysics'

describe('bottomSheetPhysics', () => {
  it('下拉手势 1:1 线性跟随手指位移', () => {
    assert.equal(computeSheetDragOffset(0), 0)
    assert.equal(computeSheetDragOffset(64.5), 64.5)
    assert.equal(computeSheetDragOffset(220), 220)
  })

  it('上拉手势施加非线性橡胶阻尼且不超过上限', () => {
    const smallPull = computeSheetDragOffset(-30, 28)
    const hugePull = computeSheetDragOffset(-1000, 28)
    assert.ok(smallPull < 0 && smallPull > -28)
    assert.ok(hugePull < smallPull && hugePull >= -28)
    assert.equal(computeSheetDragOffset(-50, 0), 0)
  })

  it('超过高度比例阈值时判定关闭抽屉', () => {
    assert.equal(
      shouldDismissBottomSheet({ offsetY: 140, velocityPxPerMs: 0.1, sheetHeight: 480 }),
      true
    )
    assert.equal(
      shouldDismissBottomSheet({ offsetY: 120, velocityPxPerMs: 0.1, sheetHeight: 480 }),
      false
    )
  })

  it('快速下滑轻扫超过速度阈值且具备最小位移时判定关闭', () => {
    assert.equal(
      shouldDismissBottomSheet({ offsetY: 40, velocityPxPerMs: 0.72, sheetHeight: 600 }),
      true
    )
    // 位移太小不误触关闭
    assert.equal(
      shouldDismissBottomSheet({ offsetY: 12, velocityPxPerMs: 1.2, sheetHeight: 600 }),
      false
    )
  })

  it('上拉或零位移不会触发关闭', () => {
    assert.equal(
      shouldDismissBottomSheet({ offsetY: -80, velocityPxPerMs: 1.5, sheetHeight: 500 }),
      false
    )
    assert.equal(
      shouldDismissBottomSheet({ offsetY: 0, velocityPxPerMs: 2.0, sheetHeight: 500 }),
      false
    )
  })

  it('背景遮罩透明度随下拉平滑衰减且容忍异常值', () => {
    assert.equal(computeBackdropOpacity(0, 500, 1), 1)
    assert.equal(computeBackdropOpacity(500, 500, 1), 0.15)
    const mid = computeBackdropOpacity(250, 500, 1)
    assert.ok(mid > 0.5 && mid < 0.65)
    assert.equal(computeSheetDragOffset(Number.NaN), 0)
    assert.equal(computeBackdropOpacity(Number.NaN, 0, 0.8), 0.8)
  })
})
