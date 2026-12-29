export type WorkflowHealthGrade = 'excellent' | 'good' | 'attention' | 'critical'

export type WorkflowPipelineKey = 'lint' | 'tags' | 'duplicates' | 'fold' | 'ingestion'

export interface WorkflowHealthInput {
  overallScore?: number
  categories?: Array<{
    name: string
    label: string
    score: number
    maxScore: number
    issues: Array<{ severity: string; message: string; note?: string }>
  }>
  stats?: {
    totalNotes: number
    totalLinks: number
    totalTags: number
    orphanNotes: number
    danglingLinks: number
    avgWordsPerNote?: number
  }
}

export interface WorkflowActionItem {
  id: string
  priority: 'P0' | 'P1' | 'P2'
  title: string
  detail: string
  recommendedPipeline: WorkflowPipelineKey
}

export interface WorkflowAuditReport {
  score: number
  grade: WorkflowHealthGrade
  totalNotes: number
  totalLinks: number
  totalTags: number
  orphanNotes: number
  danglingLinks: number
  totalIssues: number
  highSeverityIssues: number
  linkDensity: number
  actionChecklist: WorkflowActionItem[]
}

function resolveGrade(score: number): WorkflowHealthGrade {
  if (score >= 85) return 'excellent'
  if (score >= 70) return 'good'
  if (score >= 50) return 'attention'
  return 'critical'
}

export function evaluateWorkflowHealth(
  report: WorkflowHealthInput | null | undefined
): WorkflowAuditReport {
  if (!report || !report.stats) {
    return {
      score: 0,
      grade: 'critical',
      totalNotes: 0,
      totalLinks: 0,
      totalTags: 0,
      orphanNotes: 0,
      danglingLinks: 0,
      totalIssues: 0,
      highSeverityIssues: 0,
      linkDensity: 0,
      actionChecklist: [
        {
          id: 'init_scan',
          priority: 'P0',
          title: '先执行一次全库健康检查',
          detail: '当前尚未加载知识库审计快照，请先切换到「健康检查」运行扫描。',
          recommendedPipeline: 'lint',
        },
      ],
    }
  }

  const stats = report.stats
  const totalNotes = Math.max(0, Number(stats.totalNotes) || 0)
  const totalLinks = Math.max(0, Number(stats.totalLinks) || 0)
  const totalTags = Math.max(0, Number(stats.totalTags) || 0)
  const orphanNotes = Math.max(0, Number(stats.orphanNotes) || 0)
  const danglingLinks = Math.max(0, Number(stats.danglingLinks) || 0)
  const linkDensity = totalNotes > 0 ? Math.round((totalLinks / totalNotes) * 100) / 100 : 0

  const categories = Array.isArray(report.categories) ? report.categories : []
  let totalIssues = 0
  let highSeverityIssues = 0
  let hasDuplicateHint = false

  for (const cat of categories) {
    const issues = Array.isArray(cat.issues) ? cat.issues : []
    totalIssues += issues.length
    for (const issue of issues) {
      const sev = String(issue.severity || '').toLowerCase()
      if (sev === 'error' || sev === 'high') {
        highSeverityIssues += 1
      }
      if (/重复|duplicate/i.test(`${cat.name} ${cat.label} ${issue.message}`)) {
        hasDuplicateHint = true
      }
    }
  }

  const rawScore = typeof report.overallScore === 'number' ? report.overallScore : 0
  const score = Math.max(0, Math.min(100, Math.round(rawScore)))
  const grade = resolveGrade(score)

  const actions: WorkflowActionItem[] = []

  if (danglingLinks > 0) {
    actions.push({
      id: 'fix_dangling',
      priority: danglingLinks >= 5 ? 'P0' : 'P1',
      title: `修复 ${danglingLinks} 条失效双链`,
      detail: '存在指向未创建笔记的 Wikilinks，建议在健康检查中执行自动补链或清理。',
      recommendedPipeline: 'lint',
    })
  }

  if (highSeverityIssues > 0) {
    actions.push({
      id: 'fix_high_severity',
      priority: 'P0',
      title: `处理 ${highSeverityIssues} 项高危审计告警`,
      detail: '优先解决 error / high 级别问题，确保索引与知识图谱结构稳定。',
      recommendedPipeline: 'lint',
    })
  }

  if (orphanNotes > 0) {
    actions.push({
      id: 'connect_orphans',
      priority: orphanNotes >= 5 ? 'P1' : 'P2',
      title: `整理 ${orphanNotes} 篇孤立笔记`,
      detail: '使用「笔记整理」将其归入对应学科 MOC 并补充双向链接，提升检索召回率。',
      recommendedPipeline: 'fold',
    })
  }

  if (hasDuplicateHint) {
    actions.push({
      id: 'merge_duplicates',
      priority: 'P1',
      title: '排查并合并重复知识点笔记',
      detail: '审计发现疑似重复内容，建议在「重复检测」中复核合并。',
      recommendedPipeline: 'duplicates',
    })
  }

  if (totalTags === 0 && totalNotes > 0) {
    actions.push({
      id: 'build_tags',
      priority: 'P1',
      title: '为笔记库建立规范标签体系',
      detail: '当前有效标签数为 0，建议前往「标签管理」补充学科与考点标签。',
      recommendedPipeline: 'tags',
    })
  }

  if (totalNotes === 0) {
    actions.push({
      id: 'ingest_first',
      priority: 'P0',
      title: '导入首批学习讲义或真题笔记',
      detail: '知识库为空，请前往「文档摄取」上传 PDF / Word / Markdown 启动知识织网。',
      recommendedPipeline: 'ingestion',
    })
  }

  if (actions.length === 0) {
    actions.push({
      id: 'routine_check',
      priority: 'P2',
      title: '保持例行周度整理与增量摄取',
      detail: '当前知识库结构健康，可继续通过文档摄取沉淀新考点并定期复检。',
      recommendedPipeline: 'ingestion',
    })
  }

  const order: Record<'P0' | 'P1' | 'P2', number> = { P0: 0, P1: 1, P2: 2 }
  actions.sort((a, b) => order[a.priority] - order[b.priority])

  return {
    score,
    grade,
    totalNotes,
    totalLinks,
    totalTags,
    orphanNotes,
    danglingLinks,
    totalIssues,
    highSeverityIssues,
    linkDensity,
    actionChecklist: actions,
  }
}

export function buildWorkflowAuditMarkdown(audit: WorkflowAuditReport): string {
  const gradeLabel: Record<WorkflowHealthGrade, string> = {
    excellent: '优秀',
    good: '良好',
    attention: '需关注',
    critical: '待治理',
  }

  const lines: string[] = [
    `# 知识库工作流健康审计报告`,
    ``,
    `- **健康评分**：${audit.score} / 100（${gradeLabel[audit.grade]}）`,
    `- **笔记总数**：${audit.totalNotes}`,
    `- **双链总数 / 密度**：${audit.totalLinks} 条 / ${audit.linkDensity} 条每篇`,
    `- **标签总数**：${audit.totalTags}`,
    `- **孤立笔记**：${audit.orphanNotes} 篇`,
    `- **失效双链**：${audit.danglingLinks} 条`,
    `- **审计问题总数（高危）**：${audit.totalIssues}（${audit.highSeverityIssues}）`,
    ``,
    `## 优先级整理任务清单`,
    ...audit.actionChecklist.map(
      (item) => `- [ ] **[${item.priority}] ${item.title}**（推荐管线：\`${item.recommendedPipeline}\`）— ${item.detail}`
    ),
    ``,
  ]

  return lines.join('\n')
}
