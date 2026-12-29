export interface StudyAssetLike {
  id?: string
  title?: string
  name?: string
  subject?: string
  category?: string
  path?: string
}

export interface StudyHubSummaryInput {
  handouts: readonly StudyAssetLike[]
  coursewares: readonly StudyAssetLike[]
  pdfs: readonly StudyAssetLike[]
  activeSubject: string
  searchQuery: string
}

export interface SubjectAssetCount {
  subject: string
  count: number
}

export interface StudyHubSummaryReport {
  handoutCount: number
  coursewareCount: number
  pdfCount: number
  totalAssets: number
  subjectDistribution: SubjectAssetCount[]
  activeSubject: string
  searchQuery: string
  isFiltered: boolean
  recommendedNextAction: string
}

function normalizeSubjectLabel(raw?: string): string {
  const s = String(raw || '').trim()
  if (!s) return '综合通用'
  return s
}

export function buildStudyHubSummary(input: StudyHubSummaryInput): StudyHubSummaryReport {
  const handoutCount = input.handouts.length
  const coursewareCount = input.coursewares.length
  const pdfCount = input.pdfs.length
  const totalAssets = handoutCount + coursewareCount + pdfCount

  const activeSubject = String(input.activeSubject || 'all')
  const searchQuery = String(input.searchQuery || '').trim()
  const isFiltered = activeSubject !== 'all' || searchQuery.length > 0

  const buckets = new Map<string, number>()
  const bump = (raw?: string) => {
    const key = normalizeSubjectLabel(raw)
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
  }

  for (const h of input.handouts) bump(h.subject || h.category)
  for (const c of input.coursewares) bump(c.subject || c.category)
  for (const p of input.pdfs) bump(p.subject || p.category)

  const subjectDistribution: SubjectAssetCount[] = Array.from(buckets.entries())
    .map(([subject, count]) => ({ subject, count }))
    .sort((a, b) => b.count - a.count || a.subject.localeCompare(b.subject))
    .slice(0, 6)

  let recommendedNextAction = '建议从核心讲义入手建立知识框架，再结合仿真课件与真题 PDF 深化巩固。'
  if (totalAssets === 0 && isFiltered) {
    recommendedNextAction = '当前筛选条件未命中资料，建议清空关键词或切回「全部学科」。'
  } else if (totalAssets === 0) {
    recommendedNextAction = '当前资料库为空，可通过「导入资料」补充 PDF 讲义或真题试卷。'
  } else if (handoutCount > 0 && coursewareCount > 0) {
    recommendedNextAction = '建议采用「核心讲义精读 → 交互仿真课件演练 → 真题原卷查漏」三步闭环。'
  } else if (pdfCount > 0 && handoutCount === 0) {
    recommendedNextAction = '当前以真题/教材 PDF 为主，阅读时可配合页码书签记录高频错题页。'
  }

  return {
    handoutCount,
    coursewareCount,
    pdfCount,
    totalAssets,
    subjectDistribution,
    activeSubject,
    searchQuery,
    isFiltered,
    recommendedNextAction,
  }
}

export function buildStudyHubMarkdown(
  report: StudyHubSummaryReport,
  sampleTitles?: { handouts: string[]; coursewares: string[]; pdfs: string[] }
): string {
  const lines: string[] = [
    `# 学习中心跨模态资料全景清单`,
    ``,
    `- **筛选学科**：${report.activeSubject === 'all' ? '全部学科' : report.activeSubject}`,
    `- **搜索关键词**：${report.searchQuery || '（无）'}`,
    `- **资料总计**：${report.totalAssets} 项（核心讲义 ${report.handoutCount} / 仿真课件 ${report.coursewareCount} / 真题教材 PDF ${report.pdfCount}）`,
    `- **学习建议**：${report.recommendedNextAction}`,
    ``,
  ]

  if (report.subjectDistribution.length > 0) {
    lines.push(`## 学科分布（Top ${report.subjectDistribution.length}）`)
    for (const s of report.subjectDistribution) {
      lines.push(`- ${s.subject}：${s.count} 项`)
    }
    lines.push(``)
  }

  if (sampleTitles) {
    if (sampleTitles.handouts.length > 0) {
      lines.push(`## 代表讲义（最多展示 8 篇）`)
      sampleTitles.handouts.slice(0, 8).forEach((t) => lines.push(`- ${t}`))
      lines.push(``)
    }
    if (sampleTitles.coursewares.length > 0) {
      lines.push(`## 代表仿真课件（最多展示 8 个）`)
      sampleTitles.coursewares.slice(0, 8).forEach((t) => lines.push(`- ${t}`))
      lines.push(``)
    }
    if (sampleTitles.pdfs.length > 0) {
      lines.push(`## 代表 PDF 资料（最多展示 8 份）`)
      sampleTitles.pdfs.slice(0, 8).forEach((t) => lines.push(`- ${t}`))
      lines.push(``)
    }
  }

  return lines.join('\n')
}
