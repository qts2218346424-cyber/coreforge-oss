import test from 'node:test'
import assert from 'node:assert/strict'
import { buildStudyHubMarkdown, buildStudyHubSummary } from './studyHubSummary'

test('空库无筛选返回默认提示', () => {
  const report = buildStudyHubSummary({
    handouts: [],
    coursewares: [],
    pdfs: [],
    activeSubject: 'all',
    searchQuery: '',
  })
  assert.equal(report.totalAssets, 0)
  assert.equal(report.isFiltered, false)
  assert.match(report.recommendedNextAction, /导入资料/)
})

test('筛选无命中时提示清空关键词', () => {
  const report = buildStudyHubSummary({
    handouts: [],
    coursewares: [],
    pdfs: [],
    activeSubject: 'math',
    searchQuery: '不存在的知识点',
  })
  assert.equal(report.isFiltered, true)
  assert.match(report.recommendedNextAction, /清空关键词/)
})

test('混合多学科资产按数量降序排列并支持 Markdown 清单导出', () => {
  const report = buildStudyHubSummary({
    handouts: [
      { id: 'h1', title: '操作系统进程', subject: '操作系统' },
      { id: 'h2', title: '虚拟内存', subject: '操作系统' },
    ],
    coursewares: [
      { id: 'c1', title: '调度仿真', subject: '操作系统' },
      { id: 'c2', title: 'TCP握手', subject: '计算机网络' },
    ],
    pdfs: [
      { name: '2025真题.pdf', path: 'a.pdf', category: '数学一' },
    ],
    activeSubject: 'all',
    searchQuery: '',
  })
  assert.equal(report.totalAssets, 5)
  assert.equal(report.subjectDistribution[0].subject, '操作系统')
  assert.equal(report.subjectDistribution[0].count, 3)
  assert.match(report.recommendedNextAction, /三步闭环/)

  const md = buildStudyHubMarkdown(report, {
    handouts: ['操作系统进程'],
    coursewares: ['调度仿真'],
    pdfs: ['2025真题.pdf'],
  })
  assert.match(md, /学习中心跨模态资料全景清单/)
  assert.match(md, /操作系统：3 项/)
  assert.match(md, /2025真题\.pdf/)
})
