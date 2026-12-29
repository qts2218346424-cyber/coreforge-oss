import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzePlanLoad, buildPlanLoadMarkdown } from './planLoadBalancer'

test('analyzePlanLoad: 轻载/均衡/过载三档判定与默认时长估算', () => {
  const light = analyzePlanLoad(
    [{ id: '1', title: '背词', domain: 'english', completed: true }], // 默认 30m
    4 // 240m -> 13%
  )
  assert.equal(light.status, '轻载')
  assert.equal(light.plannedMinutes, 30)
  assert.equal(light.completionPct, 100)

  const balanced = analyzePlanLoad(
    [
      { id: '1', title: '408 真题', domain: 'cs_408', completed: true, estimatedMinutes: 120 },
      { id: '2', title: '高数刷题', domain: 'math', completed: false, estimatedMinutes: 90 },
    ],
    4 // 240m -> 88%
  )
  assert.equal(balanced.status, '均衡')
  assert.equal(balanced.utilizationPct, 88)
  assert.equal(balanced.remainingMinutes, 90)
  assert.equal(balanced.byDomain[0].domain, 'cs_408')

  const overloaded = analyzePlanLoad(
    [{ id: '1', title: '模拟整卷', domain: 'math', completed: false, estimatedMinutes: 300 }],
    3 // 180m -> 167%
  )
  assert.equal(overloaded.status, '过载')
  assert.match(overloaded.advice, /超出预算/)

  const md = buildPlanLoadMarkdown(balanced)
  assert.match(md, /今日备考负载诊断报告/)
  assert.match(md, /计算机 408/)
})
