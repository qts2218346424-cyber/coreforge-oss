import test from 'node:test'
import assert from 'node:assert/strict'
import { cycleNextOption, DEFAULT_CYCLE_OPTIONS, findOptionLabel } from './mobilePomodoroPresetLogic'

test('mobilePomodoroPresetLogic：按选项数组循环切换并回绕首项', () => {
  const first = cycleNextOption('standard', DEFAULT_CYCLE_OPTIONS)
  assert.equal(first.id, 'focus')
  const second = cycleNextOption('focus', DEFAULT_CYCLE_OPTIONS)
  assert.equal(second.id, 'compact')
  const wrapped = cycleNextOption('compact', DEFAULT_CYCLE_OPTIONS)
  assert.equal(wrapped.id, 'standard')
})

test('mobilePomodoroPresetLogic：正确读取当前选项中文标签', () => {
  assert.equal(findOptionLabel('focus', DEFAULT_CYCLE_OPTIONS), '专注')
})
