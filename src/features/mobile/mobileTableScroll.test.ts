import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeMobileTableScrollState,
  getMobileTableDensityClass,
} from './mobileTableScroll.ts'

test('无横向溢出时所有方向指示均为 false', () => {
  assert.deepEqual(
    computeMobileTableScrollState({ scrollLeft: 0, scrollWidth: 320, clientWidth: 360 }),
    { overflowed: false, canScrollLeft: false, canScrollRight: false, scrollPercent: 0 },
  )
})

test('刚溢出且位于最左侧时仅右侧可滑', () => {
  assert.deepEqual(
    computeMobileTableScrollState({ scrollLeft: 0, scrollWidth: 600, clientWidth: 360 }),
    { overflowed: true, canScrollLeft: false, canScrollRight: true, scrollPercent: 0 },
  )
})

test('位于中间滚动位置时左右皆可滑并计算百分比', () => {
  assert.deepEqual(
    computeMobileTableScrollState({ scrollLeft: 120, scrollWidth: 600, clientWidth: 360 }),
    { overflowed: true, canScrollLeft: true, canScrollRight: true, scrollPercent: 50 },
  )
})

test('滑到最右侧时仅左侧可滑且进度 100%', () => {
  assert.deepEqual(
    computeMobileTableScrollState({ scrollLeft: 240, scrollWidth: 600, clientWidth: 360 }),
    { overflowed: true, canScrollLeft: true, canScrollRight: false, scrollPercent: 100 },
  )
})

test('4px 容差以内视为未溢出或已抵边', () => {
  assert.equal(
    computeMobileTableScrollState({ scrollLeft: 0, scrollWidth: 364, clientWidth: 360 }).overflowed,
    false,
  )
  assert.equal(
    computeMobileTableScrollState({ scrollLeft: 3, scrollWidth: 600, clientWidth: 360 }).canScrollLeft,
    false,
  )
  assert.equal(
    computeMobileTableScrollState({ scrollLeft: 237, scrollWidth: 600, clientWidth: 360 }).canScrollRight,
    false,
  )
})

test('零宽度或负值不发生除零或异常', () => {
  assert.deepEqual(
    computeMobileTableScrollState({ scrollLeft: -10, scrollWidth: 0, clientWidth: 0 }),
    { overflowed: false, canScrollLeft: false, canScrollRight: false, scrollPercent: 0 },
  )
})

test('getMobileTableDensityClass 在紧凑与标准间正确切换', () => {
  assert.ok(getMobileTableDensityClass(true).includes('text-[11px]'))
  assert.equal(getMobileTableDensityClass(false), '')
})
