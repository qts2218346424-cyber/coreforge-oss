import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMobileSkeletonBlocks,
  estimateSkeletonHeightPx,
  getSkeletonAnimationClass,
} from './mobileSkeletonLayout.ts'

test('四种预设生成不同的骨架高度与结构', () => {
  const list = buildMobileSkeletonBlocks('list', 2)
  const card = buildMobileSkeletonBlocks('card', 2)
  const article = buildMobileSkeletonBlocks('article', 2)
  const metrics = buildMobileSkeletonBlocks('metrics', 2)
  assert.notEqual(list[0]?.heightPx, card[0]?.heightPx)
  assert.notEqual(article[0]?.heightPx, metrics[0]?.heightPx)
  assert.equal(article[0]?.rounded, 'md')
  assert.equal(card[0]?.rounded, 'xl')
})

test('count 自动钳位在 [1, 8] 范围内', () => {
  assert.equal(buildMobileSkeletonBlocks('list', 0).length, 1)
  assert.equal(buildMobileSkeletonBlocks('list', -5).length, 1)
  assert.equal(buildMobileSkeletonBlocks('list', 20).length, 8)
  assert.equal(buildMobileSkeletonBlocks('card', Number.NaN).length, 3)
})

test('所有生成的骨架块 id 唯一', () => {
  const blocks = buildMobileSkeletonBlocks('card', 6)
  const ids = new Set(blocks.map((b) => b.id))
  assert.equal(ids.size, blocks.length)
})

test('宽度百分比始终处于合法范围 (0, 100]', () => {
  for (const variant of ['list', 'card', 'article', 'metrics'] as const) {
    const blocks = buildMobileSkeletonBlocks(variant, 5)
    assert.ok(blocks.every((b) => b.widthPercent > 0 && b.widthPercent <= 100))
  }
})

test('reducedMotion 控制脉冲动画类名', () => {
  assert.equal(getSkeletonAnimationClass(false), 'animate-pulse')
  assert.equal(getSkeletonAnimationClass(true), '')
})

test('estimateSkeletonHeightPx 准确累加高度与间距', () => {
  const blocks = buildMobileSkeletonBlocks('card', 3)
  assert.equal(estimateSkeletonHeightPx(blocks, 12), 112 + 84 + 84 + 24)
})

test('空数组返回总高度 0', () => {
  assert.equal(estimateSkeletonHeightPx([], 16), 0)
})
