import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  applyMobileMarkdownSnippet,
  MOBILE_MD_SNIPPETS,
} from './mobileMarkdownInsert'

describe('mobileMarkdownInsert', () => {
  it('内置 6 个高频考研笔记快捷符号', () => {
    assert.equal(MOBILE_MD_SNIPPETS.length, 6)
    const ids = MOBILE_MD_SNIPPETS.map((x) => x.id)
    assert.ok(ids.includes('math') && ids.includes('wiki') && ids.includes('todo'))
  })

  it('空内容直接插入片段无多余前导换行', () => {
    assert.equal(applyMobileMarkdownSnippet('', MOBILE_MD_SNIPPETS[0]), '## 小节标题')
    assert.equal(applyMobileMarkdownSnippet('', MOBILE_MD_SNIPPETS[3]), '[[关联考点]]')
  })

  it('块级符号在末尾无换行时自动补空行', () => {
    const res = applyMobileMarkdownSnippet('正文段落', {
      prefix: '$$\n',
      suffix: '\n$$',
      placeholder: 'x^2',
      block: true,
    })
    assert.equal(res, '正文段落\n\n$$\nx^2\n$$')
  })

  it('块级符号在已有单换行时只补一个换行', () => {
    const res = applyMobileMarkdownSnippet('第一行\n', {
      prefix: '- [ ] ',
      placeholder: '任务',
      block: true,
    })
    assert.equal(res, '第一行\n\n- [ ] 任务')
  })

  it('行内符号按空格智能间隔', () => {
    assert.equal(
      applyMobileMarkdownSnippet('核心', { prefix: '**', suffix: '**', placeholder: '公式' }),
      '核心 **公式**'
    )
    assert.equal(
      applyMobileMarkdownSnippet('核心 ', { prefix: '**', suffix: '**', placeholder: '公式' }),
      '核心 **公式**'
    )
  })

  it('已存在双换行时不重复叠加空行', () => {
    assert.equal(
      applyMobileMarkdownSnippet('段落\n\n', { prefix: '## ', placeholder: '标题', block: true }),
      '段落\n\n## 标题'
    )
  })
})
