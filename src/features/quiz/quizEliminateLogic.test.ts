import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clearQuestionEliminated,
  computeQuizStreak,
  toggleEliminatedOption,
} from './quizEliminateLogic'

test('toggleEliminatedOption 正确添加、移除与清理空键', () => {
  let map = toggleEliminatedOption({}, 'q1', 'a')
  assert.deepEqual(map, { q1: ['A'] })

  map = toggleEliminatedOption(map, 'q1', 'C')
  assert.deepEqual(map, { q1: ['A', 'C'] })

  map = toggleEliminatedOption(map, 'q1', 'A')
  assert.deepEqual(map, { q1: ['C'] })

  map = toggleEliminatedOption(map, 'q1', 'C')
  assert.deepEqual(map, {})

  map = toggleEliminatedOption(map, 'q2', 'B')
  assert.deepEqual(clearQuestionEliminated(map, 'q2'), {})
})

test('computeQuizStreak 准确统计已答数、正确率与尾部连对题数', () => {
  const qs = [
    { id: '1', answer: 'A' },
    { id: '2', answer: 'BC', type: 'multi' },
    { id: '3', answer: 'D' },
    { id: '4', answer: 'B' },
    { id: '5', answer: 'C' },
  ]
  const stats = computeQuizStreak(
    { '1': 'A', '2': 'CB', '3': 'A', '4': 'B' },
    qs,
  )
  assert.equal(stats.answeredCount, 4)
  assert.equal(stats.totalCount, 5)
  assert.equal(stats.correctCount, 3)
  assert.equal(stats.accuracyPct, 75)
  assert.equal(stats.currentStreak, 1)

  const streak3 = computeQuizStreak(
    { '1': 'A', '2': 'BC', '3': 'D' },
    qs,
  )
  assert.equal(streak3.currentStreak, 3)
  assert.equal(streak3.accuracyPct, 100)
})
