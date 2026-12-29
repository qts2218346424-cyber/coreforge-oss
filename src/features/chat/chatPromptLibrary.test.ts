import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TUTOR_PROMPT_TEMPLATES,
  filterPromptTemplates,
  renderPromptTemplate,
} from './chatPromptLibrary'

test('内置模板数 >= 10 且支持分类与关键词筛选', () => {
  assert.ok(TUTOR_PROMPT_TEMPLATES.length >= 10)
  const cs = filterPromptTemplates('', '计算机 408')
  assert.ok(cs.length >= 2)
  const feynman = filterPromptTemplates('费曼')
  assert.equal(feynman.length, 1)
})

test('变量渲染精确替换并保留缺失变量提示', () => {
  const rendered = renderPromptTemplate(
    '学科={{subject}}，主题={{topic}}',
    { subject: '操作系统' }
  )
  assert.equal(rendered, '学科=操作系统，主题=[待填:topic]')
})
