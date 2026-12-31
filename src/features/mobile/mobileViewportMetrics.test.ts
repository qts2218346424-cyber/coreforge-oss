import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMobileViewportCssVars,
  computeMobileViewportMetrics,
} from './mobileViewportMetrics'

describe('mobileViewportMetrics', () => {
  it('无软键盘且无 visualViewport 时返回完整视口高度', () => {
    const m = computeMobileViewportMetrics({ innerHeight: 844 })
    assert.deepEqual(m, {
      innerHeightPx: 844,
      effectiveViewportHeightPx: 844,
      keyboardInsetPx: 0,
      isKeyboardOpen: false,
    })
  })

  it('浏览器地址栏轻微伸缩（< 110px）不会误判为软键盘弹出', () => {
    const m = computeMobileViewportMetrics({
      innerHeight: 844,
      visualViewportHeight: 770,
    })
    assert.equal(m.keyboardInsetPx, 74)
    assert.equal(m.isKeyboardOpen, false)
  })

  it('软键盘弹出（>= 110px）时精准计算底部占位高度', () => {
    const m = computeMobileViewportMetrics({
      innerHeight: 844,
      visualViewportHeight: 514,
      visualViewportOffsetTop: 0,
    })
    assert.equal(m.keyboardInsetPx, 330)
    assert.equal(m.isKeyboardOpen, true)
    assert.equal(m.effectiveViewportHeightPx, 514)
  })

  it('存在 visualViewportOffsetTop 时扣除滚动偏移避免虚高', () => {
    const m = computeMobileViewportMetrics({
      innerHeight: 844,
      visualViewportHeight: 500,
      visualViewportOffsetTop: 44,
    })
    assert.equal(m.keyboardInsetPx, 300)
    assert.equal(m.isKeyboardOpen, true)
  })

  it('对 NaN 与负数输入进行安全防御', () => {
    const m = computeMobileViewportMetrics({
      innerHeight: Number.NaN,
      visualViewportHeight: -200,
      visualViewportOffsetTop: -10,
    })
    assert.deepEqual(m, {
      innerHeightPx: 0,
      effectiveViewportHeightPx: 0,
      keyboardInsetPx: 0,
      isKeyboardOpen: false,
    })
  })

  it('buildMobileViewportCssVars 输出规范 CSS 自定义属性映射', () => {
    const vars = buildMobileViewportCssVars({
      innerHeightPx: 844,
      effectiveViewportHeightPx: 520,
      keyboardInsetPx: 324,
      isKeyboardOpen: true,
    })
    assert.deepEqual(vars, {
      '--cf-vvh': '520px',
      '--cf-kb-inset': '324px',
      '--cf-kb-open': '1',
    })
  })
})
