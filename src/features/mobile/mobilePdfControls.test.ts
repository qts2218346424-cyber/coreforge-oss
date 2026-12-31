import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  clampPdfPage,
  computePdfReadingProgress,
  stepPdfZoom,
} from './mobilePdfControls'

describe('mobilePdfControls', () => {
  it('clampPdfPage 正确夹紧页码边界', () => {
    assert.equal(clampPdfPage(0, 12), 1)
    assert.equal(clampPdfPage(5, 12), 5)
    assert.equal(clampPdfPage(99, 12), 12)
  })

  it('stepPdfZoom 按步长增减并限制最小最大比例', () => {
    assert.equal(stepPdfZoom(100, 20), 120)
    assert.equal(stepPdfZoom(100, -25), 75)
    assert.equal(stepPdfZoom(55, -20, 50, 220), 50)
    assert.equal(stepPdfZoom(215, 20, 50, 220), 220)
  })

  it('computePdfReadingProgress 输出百分比与中文页码文案', () => {
    assert.deepEqual(computePdfReadingProgress(3, 12), {
      percent: 25,
      label: '第 3 / 12 页 · 25%',
    })
    assert.deepEqual(computePdfReadingProgress(12, 12), {
      percent: 100,
      label: '第 12 / 12 页 · 100%',
    })
  })

  it('totalPages 为 0 或负数时安全回落为 1 页', () => {
    assert.equal(clampPdfPage(3, 0), 1)
    assert.equal(computePdfReadingProgress(3, -5).label, '第 1 / 1 页 · 100%')
  })

  it('容忍 NaN 输入', () => {
    assert.equal(clampPdfPage(Number.NaN, 10), 1)
    assert.equal(stepPdfZoom(Number.NaN, 15), 115)
  })

  it('小数页码向下取整', () => {
    assert.equal(clampPdfPage(3.9, 10.7), 3)
  })
})
