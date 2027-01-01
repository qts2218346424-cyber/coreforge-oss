import test from 'node:test'
import assert from 'node:assert/strict'
import { computeContrastRatio, meetsWcagAA } from './wcagPaletteCheckLogic'

test('wcagPaletteCheckLogic：准确计算黑白与低对比色比值及 AA 判定', () => {
  const bw = computeContrastRatio('#000000', '#FFFFFF')
  assert.equal(bw, 21)
  assert.equal(meetsWcagAA(bw), true)

  const low = computeContrastRatio('#CCCCCC', '#FFFFFF')
  assert.equal(meetsWcagAA(low, false), false)
})
