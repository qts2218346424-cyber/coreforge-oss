import test from 'node:test'
import assert from 'node:assert/strict'
import { buildProgressSnapshot, clampStepIndex } from './mobileFlashcardQuotaLogic'

test('mobileFlashcardQuotaLogic：正确裁剪完成数并输出百分比与完成态', () => {
  const p0 = buildProgressSnapshot(0, 0)
  assert.equal(p0.percent, 0)
  assert.equal(p0.isComplete, false)

  const p1 = buildProgressSnapshot(3, 4)
  assert.equal(p1.percent, 75)
  assert.equal(p1.remaining, 1)

  const p2 = buildProgressSnapshot(9, 4)
  assert.equal(p2.done, 4)
  assert.equal(p2.isComplete, true)
  assert.equal(p2.label, '已全部完成')
})

test('mobileFlashcardQuotaLogic：步骤索引正确裁剪至合法边界', () => {
  assert.equal(clampStepIndex(-2, 5), 0)
  assert.equal(clampStepIndex(9, 5), 4)
})
