import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMistakeReasonChips,
  formatMistakeFilterSummary,
} from './mobileMistakeFilters.ts'

const OPTIONS = ['全部', '概念不清', '公式记错', '计算失误', '审题遗漏']

test('空错题集返回全量零计数并保持原顺序', () => {
  const chips = buildMistakeReasonChips([], OPTIONS)
  assert.deepEqual(chips, [
    { reason: '全部', count: 0, isAll: true },
    { reason: '概念不清', count: 0, isAll: false },
    { reason: '公式记错', count: 0, isAll: false },
    { reason: '计算失误', count: 0, isAll: false },
    { reason: '审题遗漏', count: 0, isAll: false },
  ])
})

test('全部始终置顶且其余错因按命中次数降序排列', () => {
  const items = [
    { errorType: '计算失误' },
    { errorType: '概念不清' },
    { errorType: '计算失误' },
    { errorType: '计算失误' },
    { errorType: '审题遗漏' },
  ]
  const chips = buildMistakeReasonChips(items, OPTIONS)
  assert.deepEqual(chips, [
    { reason: '全部', count: 5, isAll: true },
    { reason: '计算失误', count: 3, isAll: false },
    { reason: '概念不清', count: 1, isAll: false },
    { reason: '审题遗漏', count: 1, isAll: false },
    { reason: '公式记错', count: 0, isAll: false },
  ])
})

test('兼容 errorType 与 reason 字段读取', () => {
  const chips = buildMistakeReasonChips(
    [
      { errorType: '公式记错' },
      { reason: '公式记错' },
      { errorType: null, reason: '审题遗漏' },
    ],
    OPTIONS,
  )
  assert.equal(chips.find((c) => c.reason === '公式记错')?.count, 2)
  assert.equal(chips.find((c) => c.reason === '审题遗漏')?.count, 1)
})

test('未知错因不污染预置胶囊列表但计入全部总数', () => {
  const chips = buildMistakeReasonChips(
    [{ errorType: '自定义原因' }, { errorType: '计算失误' }],
    OPTIONS,
  )
  assert.equal(chips.length, OPTIONS.length)
  assert.equal(chips[0]?.count, 2)
  assert.equal(chips.some((c) => c.reason === '自定义原因'), false)
})

test('同命中次数保持预置选项原相对顺序', () => {
  const chips = buildMistakeReasonChips(
    [{ errorType: '审题遗漏' }, { errorType: '公式记错' }],
    OPTIONS,
  )
  assert.deepEqual(
    chips.slice(1, 3).map((c) => c.reason),
    ['公式记错', '审题遗漏'],
  )
})

test('不包含全部选项时仅返回常规错因列表', () => {
  const chips = buildMistakeReasonChips(
    [{ errorType: '计算失误' }],
    ['概念不清', '计算失误'],
  )
  assert.deepEqual(chips, [
    { reason: '计算失误', count: 1, isAll: false },
    { reason: '概念不清', count: 0, isAll: false },
  ])
})

test('formatMistakeFilterSummary 正确生成全部与筛选态摘要', () => {
  assert.equal(formatMistakeFilterSummary('全部', 12, 12), '全部错题 · 共 12 题')
  assert.equal(formatMistakeFilterSummary('计算失误', 3, 12), '当前「计算失误」· 3 / 12 题')
  assert.equal(formatMistakeFilterSummary('计算失误', -2, -1), '当前「计算失误」· 0 / 0 题')
})
