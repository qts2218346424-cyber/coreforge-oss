import test from 'node:test'
import assert from 'node:assert/strict'
import { buildWorkflowAuditMarkdown, evaluateWorkflowHealth } from './workflowAudit'

test('空健康报告安全降级并返回初始化扫描任务', () => {
  const res = evaluateWorkflowHealth(null)
  assert.equal(res.score, 0)
  assert.equal(res.grade, 'critical')
  assert.equal(res.actionChecklist[0].priority, 'P0')
  assert.equal(res.actionChecklist[0].recommendedPipeline, 'lint')
})

test('健康高分库评级为 excellent 且仅保留例行建议', () => {
  const res = evaluateWorkflowHealth({
    overallScore: 92,
    categories: [{ name: 'links', label: '链接', score: 25, maxScore: 25, issues: [] }],
    stats: { totalNotes: 50, totalLinks: 120, totalTags: 18, orphanNotes: 0, danglingLinks: 0 },
  })
  assert.equal(res.grade, 'excellent')
  assert.equal(res.linkDensity, 2.4)
  assert.equal(res.totalIssues, 0)
  assert.equal(res.actionChecklist[0].priority, 'P2')
})

test('存在断链/孤立/高危/重复问题时按 P0→P1→P2 严格排序', () => {
  const res = evaluateWorkflowHealth({
    overallScore: 46,
    categories: [
      {
        name: 'quality',
        label: '重复与质量',
        score: 8,
        maxScore: 25,
        issues: [
          { severity: 'high', message: '发现重复笔记条目' },
          { severity: 'warning', message: '缺少摘要' },
        ],
      },
    ],
    stats: { totalNotes: 40, totalLinks: 20, totalTags: 0, orphanNotes: 6, danglingLinks: 7 },
  })
  assert.equal(res.grade, 'critical')
  assert.equal(res.totalIssues, 2)
  assert.equal(res.highSeverityIssues, 1)
  assert.equal(res.actionChecklist[0].priority, 'P0')
  assert.ok(res.actionChecklist.some((a) => a.recommendedPipeline === 'duplicates'))
  assert.ok(res.actionChecklist.some((a) => a.recommendedPipeline === 'tags'))
  assert.ok(res.actionChecklist.some((a) => a.recommendedPipeline === 'fold'))

  const md = buildWorkflowAuditMarkdown(res)
  assert.match(md, /知识库工作流健康审计报告/)
  assert.match(md, /\[P0\]/)
})
