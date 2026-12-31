import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateHorizontalHint } from './horizontalOverflowHint'

describe('horizontalOverflowHint', () => {
  it('无横向溢出时隐藏提示胶囊', () => {
    assert.deepEqual(
      evaluateHorizontalHint({ scrollLeft: 0, scrollWidth: 360, clientWidth: 360 }),
      { isOverflowing: false, showHintPill: false, scrollProgressPct: 0, atStart: true, atEnd: true }
    )
    assert.equal(evaluateHorizontalHint({ scrollLeft: 0, scrollWidth: 366, clientWidth: 360 }).isOverflowing, false)
  })

  it('存在溢出且未到底时展示提示胶囊与进度', () => {
    const start = evaluateHorizontalHint({ scrollLeft: 0, scrollWidth: 560, clientWidth: 360 })
    assert.equal(start.isOverflowing, true)
    assert.equal(start.showHintPill, true)
    assert.equal(start.atStart, true)
    assert.equal(start.atEnd, false)
    assert.equal(start.scrollProgressPct, 0)

    const mid = evaluateHorizontalHint({ scrollLeft: 100, scrollWidth: 560, clientWidth: 360 })
    assert.equal(mid.scrollProgressPct, 50)
    assert.equal(mid.atStart, false)
    assert.equal(mid.atEnd, false)
  })

  it('滚动到最右侧后自动收起提示胶囊', () => {
    const end = evaluateHorizontalHint({ scrollLeft: 200, scrollWidth: 560, clientWidth: 360 })
    assert.equal(end.atEnd, true)
    assert.equal(end.showHintPill, false)
    assert.equal(end.scrollProgressPct, 100)
  })

  it('手动关闭或滑过一次（dismissed）后不再显示提示', () => {
    const res = evaluateHorizontalHint({ scrollLeft: 0, scrollWidth: 560, clientWidth: 360, dismissed: true })
    assert.equal(res.isOverflowing, true)
    assert.equal(res.showHintPill, false)
  })

  it('scrollLeft 超界时安全夹紧到 100%', () => {
    const res = evaluateHorizontalHint({ scrollLeft: 999, scrollWidth: 560, clientWidth: 360 })
    assert.equal(res.scrollProgressPct, 100)
  })

  it('容忍 NaN 与负值输入', () => {
    assert.equal(evaluateHorizontalHint({ scrollLeft: -10, scrollWidth: Number.NaN, clientWidth: 360 }).isOverflowing, false)
  })
})
