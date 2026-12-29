export type PacingStatus = 'fast_accurate' | 'rushed' | 'balanced' | 'slow' | 'overtime'

export interface QuizPacingInput {
  total: number
  answered?: number
  unanswered?: number
  correct: number
  wrong: number
  timeTaken: number
  timeLimitMinutes?: number
  isOvertime?: boolean
  overtimeSeconds?: number
  mode?: string
  subjectBreakdown: Record<
    string,
    { total: number; correct: number; answered?: number; wrong?: number; unanswered?: number }
  >
}

export interface SubjectErrorShare {
  subject: string
  wrongCount: number
  totalCount: number
  errorSharePercent: number
  accuracyPercent: number
}

export interface QuizPacingReport {
  totalQuestions: number
  answeredQuestions: number
  unansweredQuestions: number
  accuracyPercent: number
  totalSeconds: number
  avgSecondsPerQuestion: number
  budgetUsagePercent: number | null
  pacingStatus: PacingStatus
  pacingLabel: string
  subjectErrorRanking: SubjectErrorShare[]
  recommendations: string[]
}

const STATUS_LABELS: Record<PacingStatus, string> = {
  fast_accurate: '高效精准',
  rushed: '审题偏急',
  balanced: '节奏稳健',
  slow: '耗时偏长',
  overtime: '超出时限',
}

export function analyzeQuizPacing(input: QuizPacingInput): QuizPacingReport {
  const totalQuestions = Math.max(0, Math.floor(Number(input.total) || 0))
  const unansweredQuestions =
    typeof input.unanswered === 'number'
      ? Math.max(0, input.unanswered)
      : Math.max(0, totalQuestions - (input.answered ?? totalQuestions))
  const answeredQuestions =
    typeof input.answered === 'number'
      ? Math.max(0, input.answered)
      : Math.max(0, totalQuestions - unansweredQuestions)

  const totalSeconds = Math.max(0, Math.round(Number(input.timeTaken) || 0))
  const correct = Math.max(0, Math.floor(Number(input.correct) || 0))
  const accuracyPercent = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0
  const avgSecondsPerQuestion =
    answeredQuestions > 0 ? Math.round((totalSeconds / answeredQuestions) * 10) / 10 : 0

  const limitSec =
    typeof input.timeLimitMinutes === 'number' && input.timeLimitMinutes > 0
      ? input.timeLimitMinutes * 60
      : 0
  const budgetUsagePercent = limitSec > 0 ? Math.round((totalSeconds / limitSec) * 100) : null

  let pacingStatus: PacingStatus = 'balanced'
  if (input.isOvertime || (budgetUsagePercent !== null && budgetUsagePercent > 100)) {
    pacingStatus = 'overtime'
  } else if (answeredQuestions > 0 && avgSecondsPerQuestion < 25 && accuracyPercent < 65) {
    pacingStatus = 'rushed'
  } else if (answeredQuestions > 0 && avgSecondsPerQuestion < 45 && accuracyPercent >= 80) {
    pacingStatus = 'fast_accurate'
  } else if (answeredQuestions > 0 && avgSecondsPerQuestion > 120) {
    pacingStatus = 'slow'
  }

  const entries = Object.entries(input.subjectBreakdown || {})
  const rawErrors = entries.map(([subject, data]) => {
    const t = Math.max(0, data.total || 0)
    const c = Math.max(0, data.correct || 0)
    const w = typeof data.wrong === 'number' ? Math.max(0, data.wrong) : Math.max(0, t - c)
    return { subject, wrongCount: w, totalCount: t, correctCount: c }
  })
  const totalWrongSum = rawErrors.reduce((acc, item) => acc + item.wrongCount, 0)

  const subjectErrorRanking: SubjectErrorShare[] = rawErrors
    .filter((item) => item.wrongCount > 0)
    .map((item) => ({
      subject: item.subject,
      wrongCount: item.wrongCount,
      totalCount: item.totalCount,
      errorSharePercent: totalWrongSum > 0 ? Math.round((item.wrongCount / totalWrongSum) * 100) : 0,
      accuracyPercent: item.totalCount > 0 ? Math.round((item.correctCount / item.totalCount) * 100) : 0,
    }))
    .sort((a, b) => b.wrongCount - a.wrongCount || b.errorSharePercent - a.errorSharePercent)

  const recommendations: string[] = []
  if (pacingStatus === 'overtime') {
    recommendations.push('本轮作答超出预设时限，建议在模考中对卡壳超过 2 分钟的题目果断标记跳过。')
  } else if (pacingStatus === 'rushed') {
    recommendations.push(`均题耗时仅 ${avgSecondsPerQuestion}s 且正确率为 ${accuracyPercent}%，建议放慢审题节奏、圈画否定词与边界条件。`)
  } else if (pacingStatus === 'slow') {
    recommendations.push(`均题耗时 ${avgSecondsPerQuestion}s 偏高，建议按题型限时训练并整理高频套路秒杀模板。`)
  } else if (pacingStatus === 'fast_accurate') {
    recommendations.push('作答速度与准确率兼优，可尝试挑战更高难度真题或压缩 10% 模考时限。')
  } else {
    recommendations.push('整体答题节奏稳健，保持定时复盘即可稳步提分。')
  }

  if (unansweredQuestions > 0) {
    recommendations.push(`尚有 ${unansweredQuestions} 道未作答题目，考场收卷前务必完成快速兜底填答。`)
  }
  if (subjectErrorRanking.length > 0) {
    const top = subjectErrorRanking[0]
    recommendations.push(`最大失分源为「${top.subject}」（错 ${top.wrongCount} 题，占本轮总错题 ${top.errorSharePercent}%），建议优先回炉。`)
  }

  return {
    totalQuestions,
    answeredQuestions,
    unansweredQuestions,
    accuracyPercent,
    totalSeconds,
    avgSecondsPerQuestion,
    budgetUsagePercent,
    pacingStatus,
    pacingLabel: STATUS_LABELS[pacingStatus],
    subjectErrorRanking,
    recommendations: recommendations.slice(0, 4),
  }
}

export function buildQuizPacingMarkdown(title: string, report: QuizPacingReport): string {
  const lines: string[] = [
    `# 刷题节奏与失分复盘报告 · ${title || '自测练习'}`,
    ``,
    `- **节奏评级**：${report.pacingLabel}`,
    `- **作答完成**：${report.answeredQuestions} / ${report.totalQuestions} 题（未答 ${report.unansweredQuestions} 题）`,
    `- **正确率**：${report.accuracyPercent}%`,
    `- **总用时 / 均题耗时**：${report.totalSeconds}s / ${report.avgSecondsPerQuestion}s`,
    `- **预算用时占比**：${report.budgetUsagePercent === null ? '不限时' : `${report.budgetUsagePercent}%`}`,
    ``,
  ]

  if (report.subjectErrorRanking.length > 0) {
    lines.push(`## 各学科失分贡献排行`)
    for (const item of report.subjectErrorRanking) {
      lines.push(`- **${item.subject}**：错 ${item.wrongCount}/${item.totalCount} 题（占总错题 ${item.errorSharePercent}%，正确率 ${item.accuracyPercent}%）`)
    }
    lines.push(``)
  }

  lines.push(`## 考场节奏建议`)
  report.recommendations.forEach((r) => lines.push(`- ${r}`))
  lines.push(``)

  return lines.join('\n')
}
