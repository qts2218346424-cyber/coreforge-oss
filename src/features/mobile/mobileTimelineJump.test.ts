import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildHistoryEraBuckets,
  findActiveHistoryEraId,
  stepHistoryEraTargetYear,
} from './mobileTimelineJump.ts'

test('空年份数组返回空年代桶与 null 跳转目标', () => {
  assert.deepEqual(buildHistoryEraBuckets([]), [])
  assert.equal(stepHistoryEraTargetYear([], 1921, 'next'), null)
})

test('覆盖全部 6 个时期时生成完整分桶并去重排序', () => {
  const buckets = buildHistoryEraBuckets([2021, 1840, 1921, 1921, 1912, 1949, 1978, 2012, 1935])
  assert.equal(buckets.length, 6)
  assert.deepEqual(
    buckets.map((b) => ({ id: b.id, targetYear: b.targetYear, count: b.count })),
    [
      { id: 'late-qing', targetYear: 1840, count: 1 },
      { id: 'early-roc', targetYear: 1912, count: 1 },
      { id: 'revolution', targetYear: 1921, count: 2 },
      { id: 'socialist', targetYear: 1949, count: 1 },
      { id: 'reform', targetYear: 1978, count: 1 },
      { id: 'new-era', targetYear: 2012, count: 2 },
    ],
  )
})

test('无考点的年代自动跳过不生成空按钮', () => {
  const buckets = buildHistoryEraBuckets([1921, 1949])
  assert.deepEqual(
    buckets.map((b) => b.id),
    ['revolution', 'socialist'],
  )
})

test('findActiveHistoryEraId 正确归类及钳位越界年份', () => {
  assert.equal(findActiveHistoryEraId(1840), 'late-qing')
  assert.equal(findActiveHistoryEraId(1919), 'early-roc')
  assert.equal(findActiveHistoryEraId(1935), 'revolution')
  assert.equal(findActiveHistoryEraId(1956), 'socialist')
  assert.equal(findActiveHistoryEraId(1992), 'reform')
  assert.equal(findActiveHistoryEraId(2025), 'new-era')
  assert.equal(findActiveHistoryEraId(1800), 'late-qing')
  assert.equal(findActiveHistoryEraId(2050), 'new-era')
})

test('向前与向后跨年代快跳准确', () => {
  const buckets = buildHistoryEraBuckets([1840, 1921, 1949, 1978])
  assert.equal(stepHistoryEraTargetYear(buckets, 1925, 'next'), 1949)
  assert.equal(stepHistoryEraTargetYear(buckets, 1955, 'prev'), 1921)
})

test('首尾年代边界循环回绕', () => {
  const buckets = buildHistoryEraBuckets([1840, 1921, 1978])
  assert.equal(stepHistoryEraTargetYear(buckets, 1840, 'prev'), 1978)
  assert.equal(stepHistoryEraTargetYear(buckets, 1978, 'next'), 1840)
})

test('单年代桶安全返回自身起始年份', () => {
  const buckets = buildHistoryEraBuckets([1921, 1935])
  assert.equal(stepHistoryEraTargetYear(buckets, 1935, 'next'), 1921)
  assert.equal(stepHistoryEraTargetYear(buckets, 1921, 'prev'), 1921)
})
