import test from 'node:test'
import assert from 'node:assert/strict'
import { BoundedTtlCache } from './storageHealthScoreLogic'

test('storageHealthScoreLogic：支持 TTL 过期、LRU 容量淘汰与命中率统计', () => {
  const cache = new BoundedTtlCache<string>(2, 1000)
  cache.set('a', '1', 1000, 0)
  cache.set('b', '2', 1000, 0)
  assert.equal(cache.get('a', 100), '1')
  cache.set('c', '3', 1000, 100)
  assert.equal(cache.get('b', 200), undefined)
  assert.equal(cache.get('a', 1500), undefined)
  const st = cache.stats()
  assert.equal(st.hits, 1)
  assert.equal(st.misses, 2)
  assert.equal(st.hitRatePct, 33)
})
