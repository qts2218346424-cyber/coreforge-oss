import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createRafThrottle,
  resolveMobilePerfTier,
  shouldDisableHeavyBlur,
  type RafScheduler,
} from './mobilePerf'

test('saveData 或 prefersReducedMotion 时判定为 low 档并关闭重度模糊', () => {
  assert.equal(resolveMobilePerfTier({ saveData: true, hardwareConcurrency: 8, deviceMemory: 8 }), 'low')
  assert.equal(resolveMobilePerfTier({ prefersReducedMotion: true, hardwareConcurrency: 8, deviceMemory: 8 }), 'low')
  assert.equal(shouldDisableHeavyBlur('low'), true)
})

test('低核数或低内存设备判定为 low 档', () => {
  assert.equal(resolveMobilePerfTier({ hardwareConcurrency: 4, deviceMemory: 4 }), 'low')
  assert.equal(resolveMobilePerfTier({ hardwareConcurrency: 6, deviceMemory: 2 }), 'low')
})

test('中高端设备分别判定为 balanced 与 high 档', () => {
  assert.equal(resolveMobilePerfTier({ hardwareConcurrency: 6, deviceMemory: 4 }), 'balanced')
  assert.equal(resolveMobilePerfTier({}), 'balanced')
  assert.equal(resolveMobilePerfTier({ hardwareConcurrency: 8, deviceMemory: 8 }), 'high')
  assert.equal(resolveMobilePerfTier({ hardwareConcurrency: 8, deviceMemory: 6 }), 'high')
  assert.equal(shouldDisableHeavyBlur('balanced'), false)
  assert.equal(shouldDisableHeavyBlur('high'), false)
})

test('createRafThrottle 在同一帧内合并多次调用并仅传递最新参数', () => {
  const queue = new Map<number, FrameRequestCallback>()
  let nextId = 1
  const scheduler: RafScheduler = {
    request: (cb) => {
      const id = nextId++
      queue.set(id, cb)
      return id
    },
    cancel: (id) => {
      queue.delete(id)
    },
  }

  const calls: number[] = []
  const throttled = createRafThrottle((val: number) => {
    calls.push(val)
  }, scheduler)

  throttled(1)
  throttled(2)
  throttled(3)

  assert.equal(calls.length, 0)
  assert.equal(queue.size, 1)

  const [[, cb]] = Array.from(queue.entries())
  queue.clear()
  cb(16)

  assert.deepEqual(calls, [3])

  throttled(4)
  assert.equal(queue.size, 1)
  throttled.cancel()
  assert.equal(queue.size, 0)
  assert.deepEqual(calls, [3])
})
