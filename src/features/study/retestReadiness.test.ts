import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildRetestDossierMarkdown, computeRetestReadiness } from './retestReadiness'

test('computeRetestReadiness: 空题库与四档准备度边界', () => {
  const empty = computeRetestReadiness([], [])
  assert.equal(empty.totalQuestions, 0)
  assert.equal(empty.overallPct, 0)
  assert.equal(empty.readinessLevel, '起步')
  assert.equal(empty.recommendedSubject, null)

  const qs = [
    { id: '1', subject: '数据结构', question: '红黑树与AVL树区别' },
    { id: '2', subject: '数据结构', question: 'Dijkstra适用条件' },
    { id: '3', subject: '操作系统', question: '进程与线程区别' },
    { id: '4', subject: '计算机网络', question: '三次握手' },
  ]
  const r = computeRetestReadiness(qs, ['1', '2', '3'])
  assert.equal(r.overallPct, 75)
  assert.equal(r.readinessLevel, '冲刺')
  assert.equal(r.recommendedSubject, '计算机网络')
  assert.equal(r.unmasteredQuestions.length, 1)

  const md = buildRetestDossierMarkdown(r, [
    { role: 'interviewer', content: '为什么需要三次握手？' },
    { role: 'candidate', content: '确认双端收发能力。' },
  ])
  assert.match(md, /考研复试准备度诊断手册/)
  assert.match(md, /优先攻克学科.*计算机网络/)
  assert.match(md, /为什么需要三次握手/)
})
