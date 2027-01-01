import test from 'node:test'
import assert from 'node:assert/strict'
import { computeVirtualSlice } from './scrollSliceWinLogic'

test('scrollSliceWinLogic：正确计算虚拟列表可见区间与上下占位高度', () => {
  const r = computeVirtualSlice(100, 500, 400, 50, 2)
  assert.equal(r.startIndex, 8)
  assert.equal(r.endIndex, 20)
  assert.equal(r.paddingTop, 400)
  assert.equal(r.paddingBottom, 4000)

  const empty = computeVirtualSlice(0, 100, 400, 50)
  assert.deepEqual(empty, { startIndex: 0, endIndex: 0, paddingTop: 0, paddingBottom: 0 })
})
