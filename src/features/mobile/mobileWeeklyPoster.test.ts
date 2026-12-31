import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWeeklyPosterSummary,
  formatStudyMinutesShort,
  resolveWeeklyBadgeTitle,
} from './mobileWeeklyPoster.ts'

test('不足 60 分钟按分钟展示', () => {
  assert.equal(formatStudyMinutesShort(45), '45 分钟')
  assert.equal(formatStudyMinutesShort(0), '0 分钟')
})

test('满 60 分钟按一位小数小时展示', () => {
  assert.equal(formatStudyMinutesShort(60), '1 小时')
  assert.equal(formatStudyMinutesShort(90), '1.5 小时')
})

test('负数与 NaN 安全钳位为 0', () => {
  assert.equal(formatStudyMinutesShort(-30), '0 分钟')
  assert.equal(formatStudyMinutesShort(Number.NaN), '0 分钟')
})

test('四档周报徽章分级判定准确', () => {
  assert.equal(
    resolveWeeklyBadgeTitle({ studyMinutes: 650, questionsSolved: 120, accuracyPercent: 85, streakDays: 7 }),
    '冲刺标兵',
  )
  assert.equal(
    resolveWeeklyBadgeTitle({ studyMinutes: 300, questionsSolved: 50, accuracyPercent: 65, streakDays: 2 }),
    '稳步进阶',
  )
  assert.equal(
    resolveWeeklyBadgeTitle({ studyMinutes: 60, questionsSolved: 10, accuracyPercent: 50, streakDays: 5 }),
    '坚持打卡',
  )
  assert.equal(
    resolveWeeklyBadgeTitle({ studyMinutes: 20, questionsSolved: 2, accuracyPercent: 40, streakDays: 1 }),
    '新周启程',
  )
})

test('正确率越界钳位至 [0, 100]', () => {
  const high = buildWeeklyPosterSummary({
    studyMinutes: 120,
    questionsSolved: 20,
    accuracyPercent: 150,
    streakDays: 2,
  })
  const low = buildWeeklyPosterSummary({
    studyMinutes: 120,
    questionsSolved: 20,
    accuracyPercent: -10,
    streakDays: 2,
  })
  assert.ok(high.shareText.includes('正确率：100%'))
  assert.ok(low.shareText.includes('正确率：0%'))
})

test('纯文本战报包含全部核心指标', () => {
  const summary = buildWeeklyPosterSummary({
    studyMinutes: 180,
    questionsSolved: 42,
    accuracyPercent: 78,
    streakDays: 6,
  })
  assert.ok(summary.shareText.includes('3 小时'))
  assert.ok(summary.shareText.includes('42 题'))
  assert.ok(summary.shareText.includes('78%'))
  assert.ok(summary.shareText.includes('6 天'))
  assert.ok(summary.shareText.includes(summary.badgeTitle))
})

test('全零初始态生成新周启程摘要', () => {
  const summary = buildWeeklyPosterSummary({
    studyMinutes: 0,
    questionsSolved: 0,
    accuracyPercent: 0,
    streakDays: 0,
  })
  assert.equal(summary.badgeTitle, '新周启程')
  assert.equal(summary.hoursLabel, '0 分钟')
})
