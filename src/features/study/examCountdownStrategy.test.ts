import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildExamCountdownStrategy,
  exportCountdownStrategyMarkdown,
  resolveCountdownPhaseId,
} from './examCountdownStrategy'

describe('examCountdownStrategy', () => {
  it('按剩余天数准确划分五个备考阶段边界', () => {
    assert.equal(resolveCountdownPhaseId(200), 'foundation')
    assert.equal(resolveCountdownPhaseId(151), 'foundation')
    assert.equal(resolveCountdownPhaseId(150), 'reinforce')
    assert.equal(resolveCountdownPhaseId(76), 'reinforce')
    assert.equal(resolveCountdownPhaseId(75), 'sprint')
    assert.equal(resolveCountdownPhaseId(31), 'sprint')
    assert.equal(resolveCountdownPhaseId(30), 'final')
    assert.equal(resolveCountdownPhaseId(1), 'final')
    assert.equal(resolveCountdownPhaseId(0), 'exam_day')
  })

  it('对负数与 NaN 输入进行安全归一化容错', () => {
    const negPlan = buildExamCountdownStrategy({
      daysRemaining: -12,
      dailyFocusMinutes: -30,
      targetLabel: '  ',
    })
    assert.equal(negPlan.phaseId, 'exam_day')
    assert.equal(negPlan.daysRemaining, 0)
    assert.equal(negPlan.completedFocusMinutes, 0)
    assert.equal(negPlan.focusProgressPct, 0)
    assert.equal(negPlan.targetLabel, '考研初试目标')

    const nanPlan = buildExamCountdownStrategy({
      daysRemaining: Number.NaN,
      dailyFocusMinutes: Number.NaN,
    })
    assert.equal(nanPlan.phaseId, 'exam_day')
    assert.equal(nanPlan.daysRemaining, 0)
    assert.equal(nanPlan.completedFocusMinutes, 0)
  })

  it('正确计算今日专注完成率与超额标识', () => {
    const halfPlan = buildExamCountdownStrategy({
      daysRemaining: 90,
      dailyFocusMinutes: 90,
    })
    assert.equal(halfPlan.targetFocusMinutes, 180)
    assert.equal(halfPlan.focusProgressPct, 50)
    assert.equal(halfPlan.focusExceeded, false)

    const overPlan = buildExamCountdownStrategy({
      daysRemaining: 45,
      dailyFocusMinutes: 260,
    })
    assert.equal(overPlan.targetFocusMinutes, 210)
    assert.equal(overPlan.focusProgressPct, 100)
    assert.equal(overPlan.focusExceeded, true)
  })

  it('所有阶段学科时间配比均包含 4 项且严格加总为 100%', () => {
    const sampleDays = [220, 120, 50, 15, 0]
    for (const days of sampleDays) {
      const plan = buildExamCountdownStrategy({ daysRemaining: days })
      assert.equal(plan.subjectAllocations.length, 4)
      const totalPct = plan.subjectAllocations.reduce((sum, item) => sum + item.percent, 0)
      assert.equal(totalPct, 100, `days=${days} 配比总和应为 100，实际为 ${totalPct}`)
      assert.equal(plan.coreActions.length, 3)
    }
  })

  it('返回的数组为拷贝，修改外部对象不会污染内置配置', () => {
    const planA = buildExamCountdownStrategy({ daysRemaining: 100 })
    planA.coreActions.push('额外篡改项')
    planA.subjectAllocations[0].percent = 99

    const planB = buildExamCountdownStrategy({ daysRemaining: 100 })
    assert.equal(planB.coreActions.length, 3)
    assert.equal(planB.subjectAllocations[0].percent, 35)
  })

  it('exportCountdownStrategyMarkdown 生成完整可读的 Markdown 报告', () => {
    const plan = buildExamCountdownStrategy({
      daysRemaining: 28,
      targetLabel: '2027 考研初试',
      dailyFocusMinutes: 160,
    })
    const md = exportCountdownStrategyMarkdown(plan)
    assert.match(md, /# 2027 考研初试 · 临考保温期行动策略/)
    assert.match(md, /距初试剩余\*\*：28 天/)
    assert.match(md, /160 \/ 150 分钟（100% · 已超额达成）/)
    assert.match(md, /## 今日三项核心行动/)
    assert.match(md, /## 学科黄金时间配比/)
    assert.match(md, /\| 政治 \| 30% \|/)
  })
})
