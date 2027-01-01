import test from 'node:test'
import assert from 'node:assert/strict'
import { buildStreakSummary, formatStreakDaysText } from './mobileDashboardCheckinLogic'

test('mobileDashboardCheckinLogic：准确计算连胜等级与下个里程碑进度', () => {
  const s1 = buildStreakSummary(0, 5)
  assert.equal(s1.nextMilestone, 3)
  assert.equal(s1.best, 5)
  assert.equal(s1.tierLabel, '刚起步')

  const s2 = buildStreakSummary(7, 4)
  assert.equal(s2.best, 7)
  assert.equal(s2.nextMilestone, 14)
  assert.equal(s2.progressPct, 50)
  assert.equal(s2.tierLabel, '渐入佳境')
})

test('mobileDashboardCheckinLogic：格式化连续天数文案', () => {
  assert.equal(formatStreakDaysText(0), '今日待打卡')
  assert.equal(formatStreakDaysText(12), '已连续 12 天')
})
