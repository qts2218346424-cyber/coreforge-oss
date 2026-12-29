import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateMarkdownTable, KAOYAN_NOTE_TEMPLATES } from '../noteTemplates'

test('KAOYAN_NOTE_TEMPLATES: 内置 5 套完整模板且 id 唯一', () => {
  assert.equal(KAOYAN_NOTE_TEMPLATES.length, 5)
  const seen = new Set<string>()
  for (const tpl of KAOYAN_NOTE_TEMPLATES) {
    assert.equal(seen.has(tpl.id), false, `重复模板 id: ${tpl.id}`)
    seen.add(tpl.id)
    assert.ok(tpl.name.length > 0)
    assert.ok(tpl.subject.length > 0)
    assert.ok(tpl.content.length > 20)
  }
})

test('generateMarkdownTable: 自定义表头、管道符转义与默认表头生成', () => {
  const md = generateMarkdownTable(2, 3, ['算法|名称', '时间复杂度'])
  const lines = md.split('\n')
  assert.equal(lines.length, 4)
  assert.equal(lines[0], '| 算法\\|名称 | 时间复杂度 | 列 3 |')
  assert.equal(lines[1], '| :--- | :--- | :--- |')
  assert.equal(lines[2], '| 内容 1-1 | 内容 1-2 | 内容 1-3 |')
  assert.equal(lines[3], '| 内容 2-1 | 内容 2-2 | 内容 2-3 |')
})

test('generateMarkdownTable: 行列边界钳制在 1-20 × 1-10', () => {
  const small = generateMarkdownTable(0, -3)
  assert.equal(small.split('\n').length, 3)
  assert.equal(small.split('\n')[0], '| 列 1 |')

  const large = generateMarkdownTable(99, 50)
  const lines = large.split('\n')
  assert.equal(lines.length, 22)
  const colCount = lines[0].split('|').length - 2
  assert.equal(colCount, 10)
})
