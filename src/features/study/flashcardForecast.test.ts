import test from 'node:test'
import assert from 'node:assert/strict'
import { buildFlashcardForecast, buildFlashcardForecastMarkdown } from './flashcardForecast'

test('空卡组返回轻负荷与无峰值日', () => {
  const r = buildFlashcardForecast([], '2026-12-01')
  assert.equal(r.totalCards, 0)
  assert.equal(r.peakDay, null)
  assert.equal(r.pressureLevel, 'light')
  assert.equal(r.days.length, 7)
})

test('准确分桶逾期/今日/未来 6 天并触发高压预警', () => {
  const cards = [
    { id: '1', nextReviewAt: '2026-11-28T00:00:00Z', isForgotten: true, masteryLevel: 1 },
    { id: '2', nextReviewAt: '2026-12-01T08:00:00Z', masteryLevel: 3 },
    { id: '3', nextReviewAt: '2026-12-02T08:00:00Z', masteryLevel: 4 },
    { id: '4', nextReviewAt: '2026-12-06T08:00:00Z', masteryLevel: 2 },
    { id: '5', nextReviewAt: '2026-12-20T08:00:00Z', masteryLevel: 5 },
  ]
  const r = buildFlashcardForecast(cards, '2026-12-01')
  assert.equal(r.overdueCount, 1)
  assert.equal(r.dueTodayCount, 1)
  assert.equal(r.days[0].dueCount, 2)
  assert.equal(r.days[1].dueCount, 1)
  assert.equal(r.days[5].dueCount, 1)
  assert.equal(r.next7DaysTotal, 4)
  assert.equal(r.forgottenCount, 1)
  assert.equal(r.avgMastery, 3)

  const heavy = Array.from({ length: 42 }, (_, i) => ({ id: `h${i}`, nextReviewAt: '2026-11-30' }))
  const hr = buildFlashcardForecast(heavy, '2026-12-01')
  assert.equal(hr.pressureLevel, 'heavy')

  const md = buildFlashcardForecastMarkdown(r)
  assert.match(md, /闪卡 7 天记忆曲线复习预测/)
  assert.match(md, /2026-12-01/)
})
