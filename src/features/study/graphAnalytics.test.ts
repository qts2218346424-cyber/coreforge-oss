import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeKnowledgeGraph, buildGraphAnalyticsMarkdown } from './graphAnalytics'

test('analyzeKnowledgeGraph: 空图安全返回零指标', () => {
  const r = analyzeKnowledgeGraph([], [])
  assert.equal(r.totalNodes, 0)
  assert.equal(r.totalEdges, 0)
  assert.equal(r.avgDegree, 0)
  assert.equal(r.connectedComponents, 0)
  assert.equal(r.orphanCount, 0)
})

test('analyzeKnowledgeGraph: 兼容字符串边与 D3 对象边、计算连通分量与孤立点', () => {
  const nodes = [
    { id: 'a', label: '进程管理', group: 'cs_os', tags: ['408', '高频'] },
    { id: 'b', label: '死锁', group: 'cs_os', tags: ['高频'] },
    { id: 'c', label: '银行家算法', group: 'cs_os', tags: ['408'] },
    { id: 'd', label: '孤立考点', group: 'math_gaoshu', tags: [] },
  ]
  const links = [
    { source: 'a', target: 'b' },
    { source: { id: 'b' }, target: { id: 'c' } },
    // 重复反向边与自环应去重/忽略
    { source: 'b', target: 'a' },
    { source: 'a', target: 'a' },
  ]
  const r = analyzeKnowledgeGraph(nodes, links)
  assert.equal(r.totalNodes, 4)
  assert.equal(r.totalEdges, 2)
  assert.equal(r.avgDegree, 1)
  assert.equal(r.connectedComponents, 2)
  assert.equal(r.orphanCount, 1)
  assert.equal(r.orphanNodes[0]?.id, 'd')
  assert.equal(r.topHubs[0]?.id, 'b')
  assert.equal(r.topHubs[0]?.degree, 2)
  assert.equal(r.groupDistribution[0]?.name, 'cs_os')
  assert.equal(r.tagDistribution.length, 2)

  const md = buildGraphAnalyticsMarkdown(r)
  assert.match(md, /知识图谱健康度诊断报告/)
  assert.match(md, /死锁/)
  assert.match(md, /孤立考点/)
})
