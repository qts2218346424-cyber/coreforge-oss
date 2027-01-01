import test from 'node:test'
import assert from 'node:assert/strict'
import { computeBackoffDelayMs, evaluatePace } from './mobileRetestTimerLogic'

test('mobileRetestTimerLogic：正确区分领先/稳健/建议提速三档节奏', () => {
  assert.equal(evaluatePace(60, 100, 1).status, 'fast')
  assert.equal(evaluatePace(100, 100, 1).status, 'steady')
  assert.equal(evaluatePace(280, 100, 2).status, 'slow')
  assert.equal(evaluatePace(200, 100, 2).avgValue, 100)
})

test('mobileRetestTimerLogic：退避延迟遵循指数增长与上限裁剪', () => {
  assert.equal(computeBackoffDelayMs(0, 300, 2000), 300)
  assert.equal(computeBackoffDelayMs(2, 300, 2000), 1200)
  assert.equal(computeBackoffDelayMs(5, 300, 2000), 2000)
})
