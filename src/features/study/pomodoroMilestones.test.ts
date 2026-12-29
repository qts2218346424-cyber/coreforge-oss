import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPomodoroMilestoneMarkdown,
  evaluatePomodoroMilestones,
} from './pomodoroMilestones'

test('空日志返回 0 天连续与 0 枚解锁', () => {
  const r = evaluatePomodoroMilestones([], 600, '2026-12-10')
  assert.equal(r.totalMinutes, 0)
  assert.equal(r.streakDays, 0)
  assert.equal(r.unlockedCount, 0)
  assert.equal(r.nextBadge?.title, '初次启航')
})

test('准确计算连续天数、周达成率与徽章解锁', () => {
  const logs = [
    { minutes: 120, dateKey: '2026-12-10' },
    { minutes: 90, dateKey: '2026-12-09' },
    { minutes: 120, dateKey: '2026-12-08' },
    { minutes: 50, dateKey: '2026-11-20' },
  ]
  const r = evaluatePomodoroMilestones(logs, 300, '2026-12-10')
  assert.equal(r.totalMinutes, 380)
  assert.equal(r.weekMinutes, 330)
  assert.equal(r.weeklyPercent, 100)
  assert.equal(r.streakDays, 3)
  assert.equal(r.unlockedCount, 3)
  assert.equal(r.nextBadge?.title, '自律达人')
  assert.equal(r.nextBadge?.remainingMinutes, 220)

  const md = buildPomodoroMilestoneMarkdown(r)
  assert.match(md, /番茄专注周目标与里程碑报告/)
  assert.match(md, /\[x\] \*\*深度学习者\*\*/)
})
