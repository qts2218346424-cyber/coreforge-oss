import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildOutlineMarkdownSummary, extractMarkdownOutline } from '../markdownOutline'

test('extractMarkdownOutline: 解析 H1-H4、忽略围栏代码块内注释并计算章节字数', () => {
  const md = [
    '# 第一章 操作系统',
    '前言简介。',
    '## 进程管理',
    '进程是资源分配的基本单位。',
    '```bash',
    '# 这不是标题',
    'echo hi',
    '```',
    '### 调度算法',
    'FCFS 与 RR。',
    '## 内存管理',
    '分页分段。',
    '#### 补充',
    'TLB 快表。',
  ].join('\n')

  const outline = extractMarkdownOutline(md)
  assert.equal(outline.length, 5)
  assert.deepEqual(
    outline.map(i => ({ level: i.level, text: i.text, line: i.line })),
    [
      { level: 1, text: '第一章 操作系统', line: 1 },
      { level: 2, text: '进程管理', line: 3 },
      { level: 3, text: '调度算法', line: 9 },
      { level: 2, text: '内存管理', line: 11 },
      { level: 4, text: '补充', line: 13 },
    ]
  )
  assert.ok(outline[0].sectionWords > outline[1].sectionWords)
  assert.ok(outline[1].sectionWords > outline[2].sectionWords)
  assert.equal(outline[2].sectionWords, 'FCFS与RR。'.length)
  assert.equal(md.slice(outline[1].charOffset).startsWith('## 进程管理'), true)
})

test('extractMarkdownOutline: 剥离行内装饰并保证重名标题 id 唯一', () => {
  const md = [
    '## **重点** `考点` ##',
    '内容A',
    '## 重点 考点',
    '内容B',
  ].join('\n')
  const outline = extractMarkdownOutline(md)
  assert.equal(outline.length, 2)
  assert.equal(outline[0].text, '重点 考点')
  assert.equal(outline[1].text, '重点 考点')
  assert.notEqual(outline[0].id, outline[1].id)
})

test('buildOutlineMarkdownSummary: 按最小层级输出缩进目录文本', () => {
  const md = '## 概览\nabc\n### 细节\ndefg'
  const summary = buildOutlineMarkdownSummary(extractMarkdownOutline(md))
  assert.match(summary, /^- 概览（/m)
  assert.match(summary, /^  - 细节（4 字）/m)
  assert.equal(buildOutlineMarkdownSummary([]), '')
})
