import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateTapGuard, pruneExpiredTapGuards } from './mobileTapGuard.ts'

test('首次点击直接放行并记录时间戳', () => {
  const res = evaluateTapGuard({}, 'submit', 1000, 600)
  assert.equal(res.allowed, true)
  assert.equal(res.remainingMs, 0)
  assert.equal(res.nextState.submit, 1000)
})

test('冷却期内拦截点击并返回剩余毫秒数', () => {
  const first = evaluateTapGuard({}, 'submit', 1000, 600)
  const second = evaluateTapGuard(first.nextState, 'submit', 1250, 600)
  assert.equal(second.allowed, false)
  assert.equal(second.remainingMs, 350)
  assert.equal(second.nextState.submit, 1000)
})

test('冷却结束时再次放行并刷新时间戳', () => {
  const first = evaluateTapGuard({}, 'submit', 1000, 600)
  const second = evaluateTapGuard(first.nextState, 'submit', 1600, 600)
  assert.equal(second.allowed, true)
  assert.equal(second.remainingMs, 0)
  assert.equal(second.nextState.submit, 1600)
})

test('不同 key 互不干扰', () => {
  const s1 = evaluateTapGuard({}, 'btn-a', 1000, 600)
  const s2 = evaluateTapGuard(s1.nextState, 'btn-b', 1100, 600)
  assert.equal(s2.allowed, true)
  assert.equal(s2.nextState['btn-a'], 1000)
  assert.equal(s2.nextState['btn-b'], 1100)
})

test('0ms 冷却时间始终放行', () => {
  const s1 = evaluateTapGuard({}, 'fast', 1000, 0)
  const s2 = evaluateTapGuard(s1.nextState, 'fast', 1000, 0)
  assert.equal(s2.allowed, true)
})

test('pruneExpiredTapGuards 清理过期键并保留活跃键', () => {
  const pruned = pruneExpiredTapGuards(
    { old: 1000, fresh: 58000 },
    62000,
    5000,
  )
  assert.deepEqual(pruned, { fresh: 58000 })
})

test('时钟倒退导致负数时间差时按 0 冷却拦截不抛错', () => {
  const res = evaluateTapGuard({ submit: 2000 }, 'submit', 1500, 600)
  assert.equal(res.allowed, false)
  assert.equal(res.remainingMs, 600)
})
