import test from 'node:test'
import assert from 'node:assert/strict'
import {
  evaluateEdgeSwipeBack,
  isEdgeSwipeRouteAllowed,
} from './mobileEdgeSwipeBack.ts'

test('首页、看板与登录路由禁用边缘右滑返回', () => {
  assert.equal(isEdgeSwipeRouteAllowed('/'), false)
  assert.equal(isEdgeSwipeRouteAllowed('/dashboard'), false)
  assert.equal(isEdgeSwipeRouteAllowed('/login'), false)
})

test('内页学习与刷题路由允许边缘右滑返回', () => {
  assert.equal(isEdgeSwipeRouteAllowed('/quiz'), true)
  assert.equal(isEdgeSwipeRouteAllowed('/editor'), true)
  assert.equal(isEdgeSwipeRouteAllowed('/settings'), true)
})

test('非左边缘起始的手势被忽略', () => {
  const res = evaluateEdgeSwipeBack({ startX: 80, startY: 300, currentX: 200, currentY: 305 })
  assert.deepEqual(res, { eligible: false, progress: 0, shouldTrigger: false })
})

test('斜向或竖向滚动手势被忽略', () => {
  const res = evaluateEdgeSwipeBack({ startX: 12, startY: 300, currentX: 70, currentY: 380 })
  assert.deepEqual(res, { eligible: false, progress: 0, shouldTrigger: false })
})

test('左滑负位移不触发返回', () => {
  const res = evaluateEdgeSwipeBack({ startX: 20, startY: 200, currentX: 5, currentY: 200 })
  assert.deepEqual(res, { eligible: false, progress: 0, shouldTrigger: false })
})

test('右滑达到阈值时触发返回且进度为 1', () => {
  const res = evaluateEdgeSwipeBack({ startX: 10, startY: 240, currentX: 90, currentY: 245 })
  assert.equal(res.eligible, true)
  assert.equal(res.progress, 1)
  assert.equal(res.shouldTrigger, true)
})

test('半程右滑返回 0.5 进度且未触发', () => {
  const res = evaluateEdgeSwipeBack({ startX: 10, startY: 240, currentX: 46, currentY: 242 })
  assert.equal(res.eligible, true)
  assert.equal(res.progress, 0.5)
  assert.equal(res.shouldTrigger, false)
})
