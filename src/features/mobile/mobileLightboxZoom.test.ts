import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_ZOOM_SCALE,
  MIN_ZOOM_SCALE,
  clampZoomScale,
  cycleDoubleTapZoom,
  getZoomHudState,
  stepZoomScale,
} from './mobileLightboxZoom.ts'

test('clampZoomScale 钳位上下限并保留 2 位小数', () => {
  assert.equal(clampZoomScale(0.1), MIN_ZOOM_SCALE)
  assert.equal(clampZoomScale(4.5), MAX_ZOOM_SCALE)
  assert.equal(clampZoomScale(1.236), 1.24)
})

test('非有限数值安全回退至 1.0', () => {
  assert.equal(clampZoomScale(Number.NaN), 1)
  assert.equal(clampZoomScale(Number.POSITIVE_INFINITY), 1)
  assert.equal(clampZoomScale(Number.NEGATIVE_INFINITY), 1)
})

test('stepZoomScale 按 0.2 步进放大与缩小且不越界', () => {
  assert.equal(stepZoomScale(1.0, 'in'), 1.2)
  assert.equal(stepZoomScale(1.0, 'out'), 0.8)
  assert.equal(stepZoomScale(1.9, 'in'), MAX_ZOOM_SCALE)
  assert.equal(stepZoomScale(0.7, 'out'), MIN_ZOOM_SCALE)
})

test('cycleDoubleTapZoom 按 1.5 -> 2.0 -> 1.0 循环', () => {
  assert.equal(cycleDoubleTapZoom(1.0), 1.5)
  assert.equal(cycleDoubleTapZoom(1.5), 2.0)
  assert.equal(cycleDoubleTapZoom(2.0), 1.0)
})

test('getZoomHudState 格式化百分比并准确标记边界禁用', () => {
  assert.deepEqual(getZoomHudState(1.0), {
    percentLabel: '100%',
    canZoomIn: true,
    canZoomOut: true,
    isDefault: true,
  })
  assert.deepEqual(getZoomHudState(MAX_ZOOM_SCALE), {
    percentLabel: '200%',
    canZoomIn: false,
    canZoomOut: true,
    isDefault: false,
  })
  assert.deepEqual(getZoomHudState(MIN_ZOOM_SCALE), {
    percentLabel: '60%',
    canZoomIn: true,
    canZoomOut: false,
    isDefault: false,
  })
})

test('中间比例 isDefault 为 false 且双方向可缩放', () => {
  const hud = getZoomHudState(1.4)
  assert.equal(hud.percentLabel, '140%')
  assert.equal(hud.isDefault, false)
  assert.equal(hud.canZoomIn, true)
  assert.equal(hud.canZoomOut, true)
})

test('连续 10 次放大后稳定停在 MAX_ZOOM_SCALE', () => {
  let scale = 1.0
  for (let i = 0; i < 10; i += 1) scale = stepZoomScale(scale, 'in')
  assert.equal(scale, MAX_ZOOM_SCALE)
})
