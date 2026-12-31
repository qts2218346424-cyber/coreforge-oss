import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeCenterScrollLeft,
  computeScrollEdges,
  stepTabIndex,
} from './segmentedTabsCalc'

describe('segmentedTabsCalc', () => {
  it('内容未超出容器时不显示任何渐隐边', () => {
    assert.deepEqual(
      computeScrollEdges({ scrollLeft: 0, scrollWidth: 320, clientWidth: 360 }),
      { isScrollable: false, showLeftFade: false, showRightFade: false }
    )
  })

  it('可滚动容器在起点/中段/终点准确控制左右渐隐边', () => {
    assert.deepEqual(
      computeScrollEdges({ scrollLeft: 0, scrollWidth: 600, clientWidth: 360 }),
      { isScrollable: true, showLeftFade: false, showRightFade: true }
    )
    assert.deepEqual(
      computeScrollEdges({ scrollLeft: 100, scrollWidth: 600, clientWidth: 360 }),
      { isScrollable: true, showLeftFade: true, showRightFade: true }
    )
    assert.deepEqual(
      computeScrollEdges({ scrollLeft: 240, scrollWidth: 600, clientWidth: 360 }),
      { isScrollable: true, showLeftFade: true, showRightFade: false }
    )
  })

  it('computeCenterScrollLeft 将选中标签居中并夹紧边界', () => {
    assert.equal(
      computeCenterScrollLeft({ itemLeft: 250, itemWidth: 80, containerWidth: 360, maxScrollLeft: 400 }),
      110
    )
    assert.equal(
      computeCenterScrollLeft({ itemLeft: 10, itemWidth: 60, containerWidth: 360, maxScrollLeft: 400 }),
      0
    )
    assert.equal(
      computeCenterScrollLeft({ itemLeft: 700, itemWidth: 90, containerWidth: 360, maxScrollLeft: 400 }),
      400
    )
  })

  it('stepTabIndex 支持环绕与非环绕切换', () => {
    assert.equal(stepTabIndex(0, -1, 5, true), 4)
    assert.equal(stepTabIndex(4, 1, 5, true), 0)
    assert.equal(stepTabIndex(0, -1, 5, false), 0)
    assert.equal(stepTabIndex(4, 1, 5, false), 4)
  })

  it('空列表与 NaN 容错', () => {
    assert.equal(stepTabIndex(2, 1, 0), 0)
    assert.equal(computeScrollEdges({ scrollLeft: Number.NaN, scrollWidth: 500, clientWidth: 300 }).showLeftFade, false)
  })
})
