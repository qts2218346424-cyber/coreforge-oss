import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  clampGraphZoom,
  computePinchScale,
  formatGraphZoomPct,
  stepGraphZoom,
} from './mobileGraphTouch'

describe('mobileGraphTouch', () => {
  it('clampGraphZoom 夹紧缩放范围并保留两位小数', () => {
    assert.equal(clampGraphZoom(0.1), 0.35)
    assert.equal(clampGraphZoom(5), 2.8)
    assert.equal(clampGraphZoom(1.236), 1.24)
    assert.equal(clampGraphZoom(Number.NaN), 1)
  })

  it('stepGraphZoom 支持放大缩小倍率并遵守边界', () => {
    assert.equal(stepGraphZoom(1, 1.25), 1.25)
    assert.equal(stepGraphZoom(1, 0.8), 0.8)
    assert.equal(stepGraphZoom(2.5, 1.5), 2.8)
  })

  it('computePinchScale 按双指间距比例计算新缩放', () => {
    assert.equal(computePinchScale(100, 150, 1), 1.5)
    assert.equal(computePinchScale(200, 100, 1), 0.5)
    assert.equal(computePinchScale(0, 150, 1.2), 1.2)
  })

  it('formatGraphZoomPct 输出百分比字符串', () => {
    assert.equal(formatGraphZoomPct(1), '100%')
    assert.equal(formatGraphZoomPct(0.75), '75%')
    assert.equal(formatGraphZoomPct(2.8), '280%')
  })

  it('异常 factor 安全回退为 1 倍', () => {
    assert.equal(stepGraphZoom(1.2, -2), 1.2)
    assert.equal(stepGraphZoom(1.2, Number.NaN), 1.2)
  })

  it('双指缩放极大值夹紧到 2.8', () => {
    assert.equal(computePinchScale(20, 400, 1.5), 2.8)
  })
})
