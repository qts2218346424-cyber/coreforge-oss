import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { buildMobileWeekDays, formatMobileWeekRange } from './mobileWeekStrip'

describe('mobileWeekStrip', () => {
  it('buildMobileWeekDays 始终从周一开始生成连续 7 天', () => {
    const anchor = new Date(2026, 11, 31) // 2026-12-31 周四
    const days = buildMobileWeekDays(anchor, 0, anchor)
    assert.equal(days.length, 7)
    assert.equal(days[0].isoDate, '2026-12-28')
    assert.equal(days[0].weekdayLabel, '一')
    assert.equal(days[6].isoDate, '2027-01-03')
    assert.equal(days[6].weekdayLabel, '日')
    assert.equal(days[3].isToday, true)
    assert.equal(days[5].isWeekend, true)
    assert.equal(days[6].isWeekend, true)
    assert.equal(days[0].isWeekend, false)
  })

  it('周日锚点也能正确回溯到当周周一', () => {
    const sunday = new Date(2027, 0, 3) // 2027-01-03 周日
    const days = buildMobileWeekDays(sunday, 0, sunday)
    assert.equal(days[0].isoDate, '2026-12-28')
    assert.equal(days[6].isoDate, '2027-01-03')
    assert.equal(days[6].isToday, true)
  })

  it('支持前后翻周偏移 weekOffset', () => {
    const anchor = new Date(2026, 11, 31)
    const nextWeek = buildMobileWeekDays(anchor, 1, anchor)
    assert.equal(nextWeek[0].isoDate, '2027-01-04')
    const prevWeek = buildMobileWeekDays(anchor, -1, anchor)
    assert.equal(prevWeek[0].isoDate, '2026-12-21')
  })

  it('formatMobileWeekRange 正确处理跨月跨年显示', () => {
    const anchor = new Date(2026, 11, 31)
    const days = buildMobileWeekDays(anchor, 0, anchor)
    assert.equal(formatMobileWeekRange(days), '12月28日 – 1月3日')
  })

  it('空数组格式化返回空字符串', () => {
    assert.equal(formatMobileWeekRange([]), '')
  })

  it('NaN weekOffset 安全视为 0', () => {
    const anchor = new Date(2026, 11, 31)
    const days = buildMobileWeekDays(anchor, Number.NaN, anchor)
    assert.equal(days[0].isoDate, '2026-12-28')
  })
})
