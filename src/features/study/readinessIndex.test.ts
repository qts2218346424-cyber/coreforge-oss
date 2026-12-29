import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildDailyReadinessMarkdown, computeReadinessIndex } from './readinessIndex'

test('computeReadinessIndex: 全零起步与高分领跑', () => {
  const start = computeReadinessIndex({
    dailyFocusMinutes: 0,
    tasksDone: 0,
    tasksTotal: 4,
    recentAccuracyPct: null,
    pendingMistakes: 0,
    dueFlashcards: 0,
  })
  assert.equal(start.grade, '刚刚起步')
  assert.equal(start.dimensions.backlog, 100)

  const high = computeReadinessIndex({
    dailyFocusMinutes: 150,
    targetFocusMinutes: 120,
    tasksDone: 4,
    tasksTotal: 4,
    recentAccuracyPct: 90,
    pendingMistakes: 2,
    dueFlashcards: 2,
  })
  assert.equal(high.grade, '冲刺领跑')
  assert.ok(high.overallScore >= 85)

  const md = buildDailyReadinessMarkdown(high, '2026-12-29')
  assert.match(md, /今日备考健康度战报（2026-12-29）/)
  assert.match(md, /冲刺领跑/)
})

test('computeReadinessIndex: 优先识别待复习积压短板', () => {
  const r = computeReadinessIndex({
    dailyFocusMinutes: 120,
    tasksDone: 4,
    tasksTotal: 4,
    recentAccuracyPct: 80,
    pendingMistakes: 18,
    dueFlashcards: 12,
  })
  assert.equal(r.dimensions.backlog, 25)
  assert.match(r.nextAction, /待复习积压 30 项/)
})
