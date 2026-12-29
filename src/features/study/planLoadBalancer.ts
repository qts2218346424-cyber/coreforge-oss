export interface PlanTaskInput {
  id: string
  title: string
  domain: string
  completed: boolean
  estimatedMinutes?: number
}

export interface PlanDomainLoad {
  domain: string
  tasks: number
  completed: number
  minutes: number
}

export type PlanLoadStatus = '轻载' | '均衡' | '过载'

export interface PlanLoadReport {
  totalTasks: number
  completedTasks: number
  completionPct: number
  plannedMinutes: number
  completedMinutes: number
  remainingMinutes: number
  budgetMinutes: number
  utilizationPct: number
  status: PlanLoadStatus
  byDomain: PlanDomainLoad[]
  advice: string
}

const DEFAULT_TASK_MINUTES = 30

export function analyzePlanLoad(tasks: PlanTaskInput[], dailyHours: number): PlanLoadReport {
  const safeTasks = Array.isArray(tasks) ? tasks : []
  const budgetMinutes = Math.max(30, Math.round((Number(dailyHours) || 0) * 60))
  const byDomainMap = new Map<string, PlanDomainLoad>()

  let completedTasks = 0
  let plannedMinutes = 0
  let completedMinutes = 0

  for (const t of safeTasks) {
    const mins =
      typeof t.estimatedMinutes === 'number' && t.estimatedMinutes > 0
        ? Math.round(t.estimatedMinutes)
        : DEFAULT_TASK_MINUTES
    plannedMinutes += mins
    if (t.completed) {
      completedTasks++
      completedMinutes += mins
    }
    const dom = String(t.domain || 'general')
    const cur = byDomainMap.get(dom) || { domain: dom, tasks: 0, completed: 0, minutes: 0 }
    cur.tasks++
    if (t.completed) cur.completed++
    cur.minutes += mins
    byDomainMap.set(dom, cur)
  }

  const totalTasks = safeTasks.length
  const remainingMinutes = Math.max(0, plannedMinutes - completedMinutes)
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const utilizationPct = Math.round((plannedMinutes / budgetMinutes) * 100)

  let status: PlanLoadStatus = '均衡'
  let advice = '今日时间预算配比健康，按优先级稳步推进即可。'
  if (utilizationPct < 70) {
    status = '轻载'
    advice = `计划仅占预算 ${utilizationPct}%，剩余弹性充足，可酌情加练一套真题或复盘薄弱错题。`
  } else if (utilizationPct > 115) {
    status = '过载'
    advice = `计划超出预算 ${utilizationPct - 100}%，建议将低优先级任务顺延至明日以保核心产出质量。`
  }

  const byDomain = Array.from(byDomainMap.values()).sort((a, b) => b.minutes - a.minutes)

  return {
    totalTasks,
    completedTasks,
    completionPct,
    plannedMinutes,
    completedMinutes,
    remainingMinutes,
    budgetMinutes,
    utilizationPct,
    status,
    byDomain,
    advice,
  }
}

const DOMAIN_LABELS: Record<string, string> = {
  cs_408: '计算机 408',
  math: '考研数学',
  english: '考研英语',
  politics: '考研政治',
  med_306: '西医 306',
  edu_311: '教育学 311',
  general: '通用',
}

export function buildPlanLoadMarkdown(report: PlanLoadReport): string {
  const lines: string[] = [
    '# 今日备考负载诊断报告',
    '',
    `- **负载状态**：${report.status}（利用率 ${report.utilizationPct}%）`,
    `- **任务完成**：${report.completedTasks} / ${report.totalTasks}（${report.completionPct}%）`,
    `- **计划 / 预算**：${report.plannedMinutes} / ${report.budgetMinutes} 分钟`,
    `- **已完成 / 剩余**：${report.completedMinutes} / ${report.remainingMinutes} 分钟`,
    `- **排期建议**：${report.advice}`,
    '',
    '## 分科时长分布',
    '| 学科 | 任务数 | 已完成 | 计划时长（分钟） |',
    '| :--- | :--- | :--- | :--- |',
    ...report.byDomain.map(d => `| ${DOMAIN_LABELS[d.domain] || d.domain} | ${d.tasks} | ${d.completed} | ${d.minutes} |`),
  ]
  return lines.join('\n')
}
