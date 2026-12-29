import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildBackwardMilestones,
  buildMilestonePlanMarkdown,
} from './studyMilestonePlanner'

test('长周期 200 天生成 4 阶段且总天数严格闭合', () => {
  const r = buildBackwardMilestones('2026-12-20', '2026-06-03')
  assert.equal(r.daysRemaining, 200)
  assert.equal(r.phases.length, 4)
  assert.equal(r.phases.reduce((s, p) => s + p.daysAllocated, 0), 200)
  const md = buildMilestonePlanMarkdown(r)
  assert.match(md, /基础夯实/)
  assert.match(md, /考前冲刺/)
})

test('短周期 20 天自动压缩为真题与冲刺两阶段', () => {
  const r = buildBackwardMilestones('2026-12-20', '2026-11-30')
  assert.equal(r.daysRemaining, 20)
  assert.equal(r.phases.length, 2)
  assert.equal(r.phases.reduce((s, p) => s + p.daysAllocated, 0), 20)
})

test('考试日已过安全返回 0 天与收官阶段', () => {
  const r = buildBackwardMilestones('2026-12-20', '2026-12-25')
  assert.equal(r.daysRemaining, 0)
  assert.equal(r.currentPhase, 'sprint')
})
