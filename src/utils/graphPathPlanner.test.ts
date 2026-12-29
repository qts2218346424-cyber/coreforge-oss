import test from 'node:test'
import assert from 'node:assert/strict'
import { buildLearningPathMarkdown, findShortestLearningPath } from './graphPathPlanner'

const NODES = [
  { id: 'A', label: '进程' },
  { id: 'B', label: '线程' },
  { id: 'C', label: '调度' },
  { id: 'D', label: '死锁' },
  { id: 'E', label: '孤立考点' },
]

const LINKS = [
  { source: 'A', target: 'B' },
  { source: { id: 'B' }, target: { id: 'C' } },
  { source: 'C', target: 'D' },
  { source: 'A', target: 'D' },
]

test('在多跳与直连间准确选出最短路径', () => {
  const res = findShortestLearningPath(NODES, LINKS, 'A', 'D')
  assert.equal(res.found, true)
  assert.equal(res.hops, 1)
  assert.deepEqual(res.path.map((p) => p.id), ['A', 'D'])
  const md = buildLearningPathMarkdown(res)
  assert.match(md, /1 跳/)
})

test('源终点相同返回 0 跳，不连通返回 found=false', () => {
  const self = findShortestLearningPath(NODES, LINKS, 'B', 'B')
  assert.equal(self.found, true)
  assert.equal(self.hops, 0)

  const disc = findShortestLearningPath(NODES, LINKS, 'A', 'E')
  assert.equal(disc.found, false)
  assert.equal(disc.reachableCount, 4)
})
