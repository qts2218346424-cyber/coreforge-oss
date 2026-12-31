import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { computeMobileHeaderState } from './mobileHeaderState'

describe('mobileHeaderState', () => {
  it('页面顶部保持完整态且无毛玻璃', () => {
    assert.deepEqual(
      computeMobileHeaderState({ scrollY: 0, prevScrollY: 0 }),
      { isCompact: false, showSubtitle: true, backdropBlurLevel: 'none', scrollDirection: 'idle' }
    )
    assert.equal(computeMobileHeaderState({ scrollY: 8, prevScrollY: 16 }).isCompact, false)
  })

  it('轻微滚动进入 sm 毛玻璃过渡态', () => {
    const res = computeMobileHeaderState({ scrollY: 20, prevScrollY: 10 })
    assert.equal(res.isCompact, false)
    assert.equal(res.showSubtitle, true)
    assert.equal(res.backdropBlurLevel, 'sm')
    assert.equal(res.scrollDirection, 'down')
  })

  it('超过紧凑阈值时收起副标题并升级为 md 毛玻璃', () => {
    const res = computeMobileHeaderState({ scrollY: 120, prevScrollY: 80, compactThresholdPx: 36 })
    assert.equal(res.isCompact, true)
    assert.equal(res.showSubtitle, false)
    assert.equal(res.backdropBlurLevel, 'md')
    assert.equal(res.scrollDirection, 'down')
  })

  it('上滑但仍在深处时维持紧凑态并标注方向 up', () => {
    const res = computeMobileHeaderState({ scrollY: 100, prevScrollY: 140 })
    assert.equal(res.isCompact, true)
    assert.equal(res.scrollDirection, 'up')
  })

  it('微小抖动（< 2px）判定为 idle', () => {
    assert.equal(computeMobileHeaderState({ scrollY: 50, prevScrollY: 51 }).scrollDirection, 'idle')
  })

  it('容忍负数与 NaN 输入', () => {
    const res = computeMobileHeaderState({ scrollY: Number.NaN, prevScrollY: -20 })
    assert.equal(res.isCompact, false)
    assert.equal(res.backdropBlurLevel, 'none')
  })
})
