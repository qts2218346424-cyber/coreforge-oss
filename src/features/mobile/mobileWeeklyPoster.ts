export interface WeeklyPosterMetrics {
  studyMinutes: number
  questionsSolved: number
  accuracyPercent: number
  streakDays: number
}

export interface WeeklyPosterSummary {
  hoursLabel: string
  badgeTitle: string
  shareText: string
}

function clampNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0
}

export function formatStudyMinutesShort(minutes: number): string {
  const safe = clampNonNegative(minutes)
  if (safe < 60) return `${safe} 分钟`
  const hours = Math.round((safe / 60) * 10) / 10
  return `${hours} 小时`
}

export function resolveWeeklyBadgeTitle(metrics: WeeklyPosterMetrics): string {
  const mins = clampNonNegative(metrics.studyMinutes)
  const acc = Number.isFinite(metrics.accuracyPercent)
    ? Math.min(100, Math.max(0, Math.round(metrics.accuracyPercent)))
    : 0
  const streak = clampNonNegative(metrics.streakDays)

  if (mins >= 600 && acc >= 80) return '冲刺标兵'
  if (mins >= 240 || acc >= 70) return '稳步进阶'
  if (streak >= 3) return '坚持打卡'
  return '新周启程'
}

export function buildWeeklyPosterSummary(
  metrics: WeeklyPosterMetrics,
): WeeklyPosterSummary {
  const safeMinutes = clampNonNegative(metrics.studyMinutes)
  const safeQuestions = clampNonNegative(metrics.questionsSolved)
  const safeAcc = Number.isFinite(metrics.accuracyPercent)
    ? Math.min(100, Math.max(0, Math.round(metrics.accuracyPercent)))
    : 0
  const safeStreak = clampNonNegative(metrics.streakDays)

  const hoursLabel = formatStudyMinutesShort(safeMinutes)
  const badgeTitle = resolveWeeklyBadgeTitle({
    studyMinutes: safeMinutes,
    questionsSolved: safeQuestions,
    accuracyPercent: safeAcc,
    streakDays: safeStreak,
  })

  const shareText = [
    `CoreForge 研核周报 · ${badgeTitle}`,
    `学习时长：${hoursLabel}`,
    `刷题数量：${safeQuestions} 题`,
    `正确率：${safeAcc}%`,
    `连续打卡：${safeStreak} 天`,
  ].join('\n')

  return { hoursLabel, badgeTitle, shareText }
}
