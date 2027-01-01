import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMetricSummary, estimateReadingMinutes } from './mobileFlashcardFlipLogic'

test('mobileFlashcardFlipLogic：估算阅读分钟数并输出健康指标摘要', () => {
  assert.equal(estimateReadingMinutes(0, 0), 1)
  assert.equal(estimateReadingMinutes(640, 5), 4)
  const m = buildMetricSummary(80, 100, '分')
  assert.equal(m.scorePct, 80)
  assert.equal(m.healthy, false)
  assert.equal(m.primaryText, '80分')
})
