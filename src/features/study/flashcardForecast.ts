export interface FlashcardForecastInput {
  id: string
  subject?: string
  nextReviewAt?: string
  intervalDays?: number
  easinessFactor?: number
  isForgotten?: boolean
  masteryLevel?: number
}

export interface DailyReviewForecast {
  date: string
  dayOffset: number
  dueCount: number
  label: string
}

export type ReviewPressureLevel = 'light' | 'moderate' | 'heavy'

export interface FlashcardForecastReport {
  totalCards: number
  overdueCount: number
  dueTodayCount: number
  next7DaysTotal: number
  peakDay: DailyReviewForecast | null
  pressureLevel: ReviewPressureLevel
  days: DailyReviewForecast[]
  forgottenCount: number
  avgMastery: number
  suggestions: string[]
}

function addDays(baseIso: string, offset: number): string {
  const [y, m, d] = baseIso.split('-').map(Number)
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) + offset))
  return dt.toISOString().slice(0, 10)
}

export function buildFlashcardForecast(
  cards: readonly FlashcardForecastInput[],
  baseDateIso: string = new Date().toISOString().slice(0, 10)
): FlashcardForecastReport {
  const safeBase = baseDateIso.slice(0, 10)
  const days: DailyReviewForecast[] = Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(safeBase, offset)
    const label = offset === 0 ? '今日' : offset === 1 ? '明日' : `${date.slice(5)}`
    return { date, dayOffset: offset, dueCount: 0, label }
  })
  const dayMap = new Map<string, DailyReviewForecast>(days.map((d) => [d.date, d]))

  let overdueCount = 0
  let dueTodayCount = 0
  let forgottenCount = 0
  let masterySum = 0

  for (const card of cards || []) {
    if (!card) continue
    if (card.isForgotten) forgottenCount += 1
    masterySum += Number(card.masteryLevel || 0)

    const dueStr = card.nextReviewAt ? String(card.nextReviewAt).slice(0, 10) : ''
    if (!dueStr || dueStr < safeBase) {
      overdueCount += 1
      days[0].dueCount += 1
    } else if (dueStr === safeBase) {
      dueTodayCount += 1
      days[0].dueCount += 1
    } else {
      const bucket = dayMap.get(dueStr)
      if (bucket) bucket.dueCount += 1
    }
  }

  const totalCards = (cards || []).length
  const next7DaysTotal = days.reduce((sum, d) => sum + d.dueCount, 0)
  const avgMastery = totalCards > 0 ? Math.round((masterySum / totalCards) * 10) / 10 : 0

  let peakDay: DailyReviewForecast | null = null
  for (const d of days) {
    if (!peakDay || d.dueCount > peakDay.dueCount) peakDay = d
  }
  if (totalCards === 0) peakDay = null

  let pressureLevel: ReviewPressureLevel = 'light'
  if (days[0].dueCount >= 40 || next7DaysTotal >= 120) {
    pressureLevel = 'heavy'
  } else if (days[0].dueCount >= 15 || next7DaysTotal >= 50) {
    pressureLevel = 'moderate'
  }

  const suggestions: string[] = []
  if (totalCards === 0) {
    suggestions.push('当前暂无闪卡，可从讲义或错题中一键沉淀易忘考点。')
  } else {
    if (overdueCount > 0) {
      suggestions.push(`存在 ${overdueCount} 张逾期未复习闪卡，建议今日优先清理以免记忆断层。`)
    }
    if (forgottenCount > 0) {
      suggestions.push(`共有 ${forgottenCount} 张「易忘」标记卡片，推荐用背诵闯关模式强化提取。`)
    }
    if (pressureLevel === 'heavy') {
      suggestions.push('未来 7 天复习负荷偏高，建议每日分早晚两轮（每轮 20 张）平滑消化。')
    } else if (pressureLevel === 'moderate') {
      suggestions.push('未来 7 天复习节奏适中，坚持每日清空今日队列即可保持稳定记忆曲线。')
    } else {
      suggestions.push('近期复习压力较轻，适合新增高价值真题考点卡片。')
    }
  }

  return {
    totalCards,
    overdueCount,
    dueTodayCount,
    next7DaysTotal,
    peakDay,
    pressureLevel,
    days,
    forgottenCount,
    avgMastery,
    suggestions: suggestions.slice(0, 3),
  }
}

export function buildFlashcardForecastMarkdown(report: FlashcardForecastReport): string {
  const pressureMap: Record<ReviewPressureLevel, string> = {
    light: '轻松',
    moderate: '适中',
    heavy: '偏高',
  }
  const lines: string[] = [
    `# 闪卡 7 天记忆曲线复习预测`,
    ``,
    `- **卡片总数**：${report.totalCards} 张（易忘 ${report.forgottenCount} 张 / 平均掌握度 ${report.avgMastery}）`,
    `- **今日待复习**：${report.days[0]?.dueCount ?? 0} 张（逾期 ${report.overdueCount} + 今日到期 ${report.dueTodayCount}）`,
    `- **未来 7 日总负荷**：${report.next7DaysTotal} 张（压力：${pressureMap[report.pressureLevel]}）`,
    ``,
    `## 每日到期分布`,
    ...report.days.map((d) => `- **${d.label}（${d.date}）**：${d.dueCount} 张`),
    ``,
    `## 复习策略建议`,
    ...report.suggestions.map((s) => `- ${s}`),
    ``,
  ]
  return lines.join('\n')
}
