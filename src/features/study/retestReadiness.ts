export interface RetestQuestionLike {
  id: string
  subject: string
  question: string
  difficulty?: string
}

export interface RetestSubjectStat {
  subject: string
  total: number
  mastered: number
  ratePct: number
}

export type ReadinessLevel = '起步' | '夯实' | '冲刺' | '稳健'

export interface RetestReadinessReport {
  totalQuestions: number
  masteredCount: number
  overallPct: number
  readinessLevel: ReadinessLevel
  recommendedSubject: string | null
  bySubject: RetestSubjectStat[]
  unmasteredQuestions: RetestQuestionLike[]
}

export function computeRetestReadiness(
  questions: RetestQuestionLike[],
  masteredIds: string[]
): RetestReadinessReport {
  const safeQ = Array.isArray(questions) ? questions : []
  const masteredSet = new Set(Array.isArray(masteredIds) ? masteredIds : [])
  const grouped = new Map<string, { total: number; mastered: number }>()
  const unmasteredQuestions: RetestQuestionLike[] = []
  let masteredCount = 0

  for (const q of safeQ) {
    const subj = String(q.subject || '通用').trim()
    const bucket = grouped.get(subj) || { total: 0, mastered: 0 }
    bucket.total++
    if (masteredSet.has(q.id)) {
      bucket.mastered++
      masteredCount++
    } else {
      unmasteredQuestions.push(q)
    }
    grouped.set(subj, bucket)
  }

  const totalQuestions = safeQ.length
  const overallPct = totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0
  const readinessLevel: ReadinessLevel =
    overallPct >= 85 ? '稳健' : overallPct >= 60 ? '冲刺' : overallPct >= 30 ? '夯实' : '起步'

  const bySubject: RetestSubjectStat[] = Array.from(grouped.entries())
    .map(([subject, stat]) => ({
      subject,
      total: stat.total,
      mastered: stat.mastered,
      ratePct: stat.total > 0 ? Math.round((stat.mastered / stat.total) * 100) : 0,
    }))
    .sort((a, b) => a.ratePct - b.ratePct || b.total - a.total)

  const weakest = bySubject.find(s => s.mastered < s.total) ?? null

  return {
    totalQuestions,
    masteredCount,
    overallPct,
    readinessLevel,
    recommendedSubject: weakest ? weakest.subject : null,
    bySubject,
    unmasteredQuestions,
  }
}

export function buildRetestDossierMarkdown(
  report: RetestReadinessReport,
  interviewHistory: Array<{ role: string; content: string }> = []
): string {
  const lines: string[] = [
    '# 考研复试准备度诊断手册',
    '',
    `- **总体掌握度**：${report.masteredCount} / ${report.totalQuestions}（${report.overallPct}% · ${report.readinessLevel}）`,
    report.recommendedSubject ? `- **优先攻克学科**：${report.recommendedSubject}` : '- **状态**：全部高频题均已掌握',
    '',
    '## 分科掌握度明细',
    '| 学科 | 已掌握 | 总题数 | 掌握率 |',
    '| :--- | :--- | :--- | :--- |',
    ...report.bySubject.map(s => `| ${s.subject} | ${s.mastered} | ${s.total} | ${s.ratePct}% |`),
  ]

  if (report.unmasteredQuestions.length > 0) {
    lines.push('', '## 待攻克高频面试题清单')
    report.unmasteredQuestions.slice(0, 30).forEach((q, idx) => {
      lines.push(`${idx + 1}. **[${q.subject}]** ${q.question}`)
    })
  }

  if (interviewHistory.length > 0) {
    lines.push('', '## 本轮模拟面试问答复盘')
    interviewHistory.forEach(msg => {
      const label = msg.role === 'interviewer' ? '导师' : '考生'
      lines.push(`- **${label}**：${msg.content}`)
    })
  }

  return lines.join('\n')
}
