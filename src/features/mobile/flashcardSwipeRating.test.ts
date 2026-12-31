import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  evaluateFlashcardSwipe,
  summarizeDueDeckMobile,
} from './flashcardSwipeRating'

describe('flashcardSwipeRating', () => {
  it('左滑达标标记需重来，倾斜角为负', () => {
    const res = evaluateFlashcardSwipe({ deltaX: -96, thresholdPx: 84 })
    assert.equal(res.outcome, 'again')
    assert.equal(res.progress, 1)
    assert.ok(res.rotationDeg < 0 && res.rotationDeg >= -12)
  })

  it('右滑达标标记已记住，倾斜角为正', () => {
    const res = evaluateFlashcardSwipe({ deltaX: 96, thresholdPx: 84 })
    assert.equal(res.outcome, 'good')
    assert.equal(res.progress, 1)
    assert.ok(res.rotationDeg > 0 && res.rotationDeg <= 12)
  })

  it('轻微滑动只显示引导文案不触发评分', () => {
    const l = evaluateFlashcardSwipe({ deltaX: -30, thresholdPx: 84 })
    assert.equal(l.outcome, 'none')
    assert.equal(l.label, '左滑重来')
    const r = evaluateFlashcardSwipe({ deltaX: 30, thresholdPx: 84 })
    assert.equal(r.outcome, 'none')
    assert.equal(r.label, '右滑记住')
  })

  it('旋转角在大位移下严格限制在 ±12 度', () => {
    assert.equal(evaluateFlashcardSwipe({ deltaX: 999 }).rotationDeg, 12)
    assert.equal(evaluateFlashcardSwipe({ deltaX: -999 }).rotationDeg, -12)
  })

  it('summarizeDueDeckMobile 准确统计待复习数量', () => {
    const now = Date.UTC(2026, 11, 31)
    const res = summarizeDueDeckMobile([
      { dueAt: now - 1000 },
      { dueAt: now + 86400000 },
      { dueAt: null },
    ], now)
    assert.equal(res.total, 3)
    assert.equal(res.dueNow, 2)
    assert.equal(res.statusLabel, '待复习 2 / 3 张')
  })

  it('空卡组与 NaN 容错', () => {
    assert.equal(summarizeDueDeckMobile([]).statusLabel, '暂无闪卡')
    assert.equal(evaluateFlashcardSwipe({ deltaX: Number.NaN }).outcome, 'none')
  })
})
