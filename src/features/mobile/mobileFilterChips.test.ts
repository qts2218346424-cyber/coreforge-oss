import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildFilterSummaryText,
  hasActiveMobileFilters,
  toggleFilterChip,
} from './mobileFilterChips'

describe('mobileFilterChips', () => {
  it('单选模式直接切换选中项，点击 resetId 回到默认', () => {
    assert.deepEqual(toggleFilterChip(['all'], 'practice', false), ['practice'])
    assert.deepEqual(toggleFilterChip(['practice'], 'mistakes', false), ['mistakes'])
    assert.deepEqual(toggleFilterChip(['mistakes'], 'all', false), ['all'])
  })

  it('多选模式支持增删并在清空时自动回落到 resetId', () => {
    const a = toggleFilterChip(['all'], 'math', true)
    assert.deepEqual(a, ['math'])
    const b = toggleFilterChip(a, 'cs', true)
    assert.deepEqual(b, ['math', 'cs'])
    const c = toggleFilterChip(b, 'math', true)
    assert.deepEqual(c, ['cs'])
    const d = toggleFilterChip(c, 'cs', true)
    assert.deepEqual(d, ['all'])
  })

  it('空白 id 被忽略', () => {
    assert.deepEqual(toggleFilterChip(['math'], '  ', true), ['math'])
  })

  it('buildFilterSummaryText 正确格式化 0/1/2/3+ 项文案', () => {
    const map = { math: '数学', cs: '408', eng: '英语' }
    assert.equal(buildFilterSummaryText([], map), '全部')
    assert.equal(buildFilterSummaryText(['all'], map), '全部')
    assert.equal(buildFilterSummaryText(['math'], map), '数学')
    assert.equal(buildFilterSummaryText(['math', 'cs'], map), '数学 · 408')
    assert.equal(buildFilterSummaryText(['math', 'cs', 'eng'], map), '数学 等 3 项')
  })

  it('hasActiveMobileFilters 准确识别是否存在筛选条件', () => {
    assert.equal(hasActiveMobileFilters(['all']), false)
    assert.equal(hasActiveMobileFilters([]), false)
    assert.equal(hasActiveMobileFilters(['practice']), true)
  })

  it('未知 id 在摘要中安全回退为原 id', () => {
    assert.equal(buildFilterSummaryText(['custom'], {}), 'custom')
  })
})
