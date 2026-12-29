import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeQuizPacing, buildQuizPacingMarkdown } from './quizPacingAnalytics'

test('0 题安全边界不会除零', () => {
  const r = analyzeQuizPacing({ total: 0, correct: 0, wrong: 0, timeTaken: 0, subjectBreakdown: {} })
  assert.equal(r.avgSecondsPerQuestion, 0)
  assert.equal(r.accuracyPercent, 0)
  assert.equal(r.budgetUsagePercent, null)
})

test('高效精准节奏识别为 fast_accurate', () => {
  const r = analyzeQuizPacing({
    total: 10,
    correct: 9,
    wrong: 1,
    timeTaken: 320,
    timeLimitMinutes: 10,
    subjectBreakdown: { 操作系统: { total: 10, correct: 9, wrong: 1 } },
  })
  assert.equal(r.pacingStatus, 'fast_accurate')
  assert.equal(r.avgSecondsPerQuestion, 32)
  assert.equal(r.budgetUsagePercent, 53)
})

test('审题偏急、超时与耗时偏长均准确分级', () => {
  const rushed = analyzeQuizPacing({
    total: 10,
    correct: 4,
    wrong: 6,
    timeTaken: 120,
    subjectBreakdown: { 计算机网络: { total: 10, correct: 4, wrong: 6 } },
  })
  assert.equal(rushed.pacingStatus, 'rushed')

  const overtime = analyzeQuizPacing({
    total: 10,
    correct: 7,
    wrong: 3,
    timeTaken: 700,
    timeLimitMinutes: 10,
    subjectBreakdown: { 数据结构: { total: 10, correct: 7, wrong: 3 } },
  })
  assert.equal(overtime.pacingStatus, 'overtime')

  const slow = analyzeQuizPacing({
    total: 5,
    correct: 4,
    wrong: 1,
    timeTaken: 700,
    subjectBreakdown: { 组成原理: { total: 5, correct: 4, wrong: 1 } },
  })
  assert.equal(slow.pacingStatus, 'slow')
})

test('失分贡献榜按错题数降序排序并导出 Markdown', () => {
  const r = analyzeQuizPacing({
    total: 20,
    answered: 18,
    unanswered: 2,
    correct: 12,
    wrong: 8,
    timeTaken: 900,
    subjectBreakdown: {
      数据结构: { total: 6, correct: 5, wrong: 1 },
      操作系统: { total: 8, correct: 3, wrong: 5 },
      计算机网络: { total: 6, correct: 4, wrong: 2 },
    },
  })
  assert.equal(r.subjectErrorRanking[0].subject, '操作系统')
  assert.equal(r.subjectErrorRanking[0].errorSharePercent, 63)
  assert.ok(r.recommendations.some((s) => s.includes('未作答')))
  const md = buildQuizPacingMarkdown('408 模考卷一', r)
  assert.match(md, /408 模考卷一/)
  assert.match(md, /操作系统/)
})
