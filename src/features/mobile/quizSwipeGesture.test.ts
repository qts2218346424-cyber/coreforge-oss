import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateQuizSwipe } from './quizSwipeGesture'

describe('quizSwipeGesture', () => {
  it('纵向阅读滚动优先，不会误触切题', () => {
    const res = evaluateQuizSwipe({ deltaX: -60, deltaY: 90, elapsedMs: 120 })
    assert.deepEqual(res, { direction: 'none', visualOffsetPx: 0, armed: false })
  })

  it('左滑超过位移阈值触发下一题', () => {
    const res = evaluateQuizSwipe({ deltaX: -85, deltaY: 12, elapsedMs: 320 })
    assert.equal(res.direction, 'next')
    assert.equal(res.armed, true)
    assert.ok(res.visualOffsetPx < 0)
  })

  it('右滑超过位移阈值触发上一题', () => {
    const res = evaluateQuizSwipe({ deltaX: 80, deltaY: -8, elapsedMs: 300 })
    assert.equal(res.direction, 'prev')
    assert.equal(res.armed, true)
    assert.ok(res.visualOffsetPx > 0)
  })

  it('快速水平轻扫超过速度阈值且达到最小距离即可切题', () => {
    const res = evaluateQuizSwipe({ deltaX: -48, deltaY: 4, elapsedMs: 80 })
    assert.equal(res.direction, 'next')
    assert.equal(res.armed, true)
  })

  it('到达首题右滑或末题左滑时施加阻尼且不触发切换', () => {
    const first = evaluateQuizSwipe({ deltaX: 120, deltaY: 0, elapsedMs: 150, canPrev: false })
    assert.equal(first.direction, 'none')
    assert.equal(first.armed, false)
    assert.ok(first.visualOffsetPx > 0 && first.visualOffsetPx <= 36)

    const last = evaluateQuizSwipe({ deltaX: -120, deltaY: 0, elapsedMs: 150, canNext: false })
    assert.equal(last.direction, 'none')
    assert.equal(last.armed, false)
    assert.ok(last.visualOffsetPx < 0 && last.visualOffsetPx >= -36)
  })

  it('容忍零位移与 NaN 异常值', () => {
    assert.equal(evaluateQuizSwipe({ deltaX: 0, deltaY: 0, elapsedMs: 0 }).armed, false)
    assert.equal(evaluateQuizSwipe({ deltaX: Number.NaN, deltaY: 0, elapsedMs: 100 }).direction, 'none')
  })
})
