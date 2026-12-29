import test from 'node:test'
import assert from 'node:assert/strict'
import { auditMarkdownFormulas, filterFormulaSnippets } from './mathFormulaAudit'

test('干净文档准确统计行内与块级公式并跳过代码块', () => {
  const md = [
    '函数 $f(x)=x^2$ 在区间内连续，价格为 \\$100。',
    '```latex',
    '$not_a_formula',
    '```',
    '$$\\int_0^1 x\\,dx = \\frac{1}{2}$$',
  ].join('\n')
  const r = auditMarkdownFormulas(md)
  assert.equal(r.inlineCount, 1)
  assert.equal(r.blockCount, 1)
  assert.equal(r.totalCount, 2)
  assert.equal(r.isClean, true)
})

test('检出未闭合 $$、未配对 $ 与花括号失衡', () => {
  const r1 = auditMarkdownFormulas('这行有个未闭合公式 $x^2 + 1')
  assert.equal(r1.isClean, false)
  assert.match(r1.issues[0].message, /未成对闭合/)

  const r2 = auditMarkdownFormulas('$$\\frac{1}{2}\n忘记闭合')
  assert.equal(r2.isClean, false)
  assert.match(r2.issues[0].message, /未闭合/)

  const r3 = auditMarkdownFormulas('$$\\frac{1{2}$$')
  assert.equal(r3.isClean, false)
  assert.match(r3.issues[0].message, /花括号/)
})

test('公式模板支持关键词与分类过滤', () => {
  const bayes = filterFormulaSnippets('贝叶斯')
  assert.equal(bayes.length, 1)
  assert.equal(bayes[0].category, '概率统计')
  const la = filterFormulaSnippets('', '线性代数')
  assert.ok(la.length >= 2)
})
