import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clampReadProgress,
  cyclePaperTheme,
  cycleReaderFontSize,
  formatPaperThemeLabel,
  formatReaderFontLabel,
} from './mobileReaderDockLogic'

test('cycleReaderFontSize 按四档顺序循环并输出中文标签', () => {
  assert.equal(cycleReaderFontSize('xs'), 'compact')
  assert.equal(cycleReaderFontSize('compact'), 'comfortable')
  assert.equal(cycleReaderFontSize('comfortable'), 'large')
  assert.equal(cycleReaderFontSize('large'), 'xs')
  assert.equal(formatReaderFontLabel('xs'), '小号')
  assert.equal(formatReaderFontLabel('large'), '大字')
})

test('cyclePaperTheme 按四色皮肤循环并输出中文标签', () => {
  assert.equal(cyclePaperTheme('auto'), 'light')
  assert.equal(cyclePaperTheme('light'), 'sepia')
  assert.equal(cyclePaperTheme('sepia'), 'dark')
  assert.equal(cyclePaperTheme('dark'), 'auto')
  assert.equal(formatPaperThemeLabel('sepia'), '护眼')
  assert.equal(formatPaperThemeLabel('dark'), '暗夜')
})

test('clampReadProgress 正确处理短文、顶部、中段与越界滚动值', () => {
  assert.equal(clampReadProgress(0, 500, 600), 100)
  assert.equal(clampReadProgress(0, 1200, 400), 0)
  assert.equal(clampReadProgress(400, 1200, 400), 50)
  assert.equal(clampReadProgress(950, 1200, 400), 100)
  assert.equal(clampReadProgress(-20, 1200, 400), 0)
})
