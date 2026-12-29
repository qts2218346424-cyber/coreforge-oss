import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildBookmarksAnkiCsv,
  escapeCsvField,
  summarizeBookmarks,
} from './bookmarkAnkiExport'

test('escapeCsvField: RFC 4180 引号、逗号与换行安全转义', () => {
  assert.equal(escapeCsvField('普通文本'), '普通文本')
  assert.equal(escapeCsvField('含,逗号'), '"含,逗号"')
  assert.equal(escapeCsvField('含"引号"'), '"含""引号"""')
  assert.equal(escapeCsvField('第一行\n第二行'), '"第一行\n第二行"')
})

test('buildBookmarksAnkiCsv: 输出 UTF-8 BOM、标准三列与选项拼接', () => {
  const csv = buildBookmarksAnkiCsv([
    {
      question: {
        question: '什么是"死锁"？',
        domain: 'cs_408',
        subject: '操作系统',
        chapter: '进程管理',
        options: { A: '互斥', B: '循环等待' },
        answer: 'AB',
        explanation: '四个必要条件,缺一不可。',
      },
      note: '高频考点',
    },
  ])
  assert.ok(csv.startsWith('\uFEFFFront,Back,Tags\r\n'))
  assert.match(csv, /什么是""死锁""？/)
  assert.match(csv, /A\. 互斥/)
  assert.match(csv, /答案：AB/)
  assert.match(csv, /我的备注：高频考点/)
  assert.match(csv, /cs_408 操作系统 进程管理/)
})

test('summarizeBookmarks: 统计总数、备注覆盖率与学科分布', () => {
  const stats = summarizeBookmarks([
    { question: { question: 'Q1', domain: 'cs_408' }, note: '好题' },
    { question: { question: 'Q2', domain: 'cs_408' }, note: '' },
    { question: { question: 'Q3', domain: 'math' } },
  ])
  assert.equal(stats.total, 3)
  assert.equal(stats.withNoteCount, 1)
  assert.equal(stats.withNotePct, 33)
  assert.deepEqual(stats.byDomain[0], { domain: 'cs_408', count: 2 })
})
