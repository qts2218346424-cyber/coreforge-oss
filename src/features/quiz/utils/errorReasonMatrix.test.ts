import test from 'node:test'
import assert from 'node:assert/strict'
import {
  analyzeErrorReasonMatrix,
  buildErrorReasonMatrixMarkdown,
  classifyErrorReason,
} from './errorReasonMatrix'

test('错因自然语言归类准确', () => {
  assert.equal(classifyErrorReason('概念不清'), 'concept')
  assert.equal(classifyErrorReason('符号抄错导致计算失误'), 'calculation')
  assert.equal(classifyErrorReason('忽略定理前提'), 'reading')
  assert.equal(classifyErrorReason('公式记错'), 'formula')
  assert.equal(classifyErrorReason('思路阻塞'), 'approach')
  assert.equal(classifyErrorReason(''), 'other')
})

test('空错题集安全返回默认提示', () => {
  const r = analyzeErrorReasonMatrix([])
  assert.equal(r.totalErrors, 0)
  assert.equal(r.primaryWeakness, null)
  assert.equal(r.masteryRate, 0)
})

test('聚合占比、掌握率、高发学科与 Markdown 导出', () => {
  const r = analyzeErrorReasonMatrix([
    { id: '1', subject: '高等数学', errorReason: '概念不清', status: 'active' },
    { id: '2', subject: '高等数学', errorReason: '概念混淆', status: 'active' },
    { id: '3', subject: '操作系统', errorReason: '概念不清', status: 'mastered' },
    { id: '4', subject: '线性代数', errorReason: '计算失误', status: 'active' },
  ])
  assert.equal(r.totalErrors, 4)
  assert.equal(r.masteredErrors, 1)
  assert.equal(r.masteryRate, 25)
  assert.equal(r.primaryWeakness?.key, 'concept')
  assert.equal(r.primaryWeakness?.sharePercent, 75)
  assert.equal(r.primaryWeakness?.topSubjects[0], '高等数学')

  const md = buildErrorReasonMatrixMarkdown(r)
  assert.match(md, /错题错因归因矩阵复盘单/)
  assert.match(md, /高等数学/)
})
