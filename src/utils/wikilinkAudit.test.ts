import test from 'node:test'
import assert from 'node:assert/strict'
import { auditNoteWikilinks, buildWikilinkAuditMarkdown, extractWikilinks } from './wikilinkAudit'

test('跳过代码块与行内代码并正确解析别名与标题锚点', () => {
  const md = [
    '参考 [[操作系统#死锁|死锁专题]] 与 [[数据结构]]',
    '行内代码 `[[假链接]]` 不应被统计',
    '```markdown',
    '[[代码块里的假链接]]',
    '```',
    '再次引用 [[缺失节点]]',
  ].join('\n')

  const links = extractWikilinks(md)
  assert.equal(links.length, 3)
  assert.equal(links[0].target, '操作系统')
  assert.equal(links[0].heading, '死锁')
  assert.equal(links[0].alias, '死锁专题')
  assert.equal(links[0].line, 1)
  assert.equal(links[2].line, 6)
})

test('准确区分有效链、死链与自引并生成补链待办 Markdown', () => {
  const md = '本篇为 [[当前笔记]]，引用 [[操作系统.md]] 与 [[不存在一]] 和 [[不存在一]]'
  const report = auditNoteWikilinks(md, ['操作系统.md', '当前笔记'], '当前笔记.md')
  assert.equal(report.totalCount, 4)
  assert.equal(report.selfCount, 1)
  assert.equal(report.validCount, 1)
  assert.equal(report.brokenCount, 2)
  assert.equal(report.missingTargets.length, 1)
  assert.equal(report.healthPercent, 50)

  const out = buildWikilinkAuditMarkdown('当前笔记', report)
  assert.match(out, /创建笔记 `不存在一\.md`/)
})
