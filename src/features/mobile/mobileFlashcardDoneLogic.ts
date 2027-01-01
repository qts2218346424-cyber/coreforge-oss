/**
 * 闪卡今日清空成就卡
 * 统计今日复习总量、准确率与连续打卡天数生成激励评语
 */

export interface StreakSummary {
  current: number
  best: number
  progressPct: number
  nextMilestone: number
  tierLabel: string
}

const MILESTONES = [3, 7, 14, 21, 30, 60, 100]

export function buildStreakSummary(currentRaw: number, bestRaw = 0): StreakSummary {
  const current = Math.max(0, Math.floor(Number.isFinite(currentRaw) ? currentRaw : 0))
  const best = Math.max(current, Math.floor(Number.isFinite(bestRaw) ? bestRaw : 0))
  const nextMilestone = MILESTONES.find(m => m > current) ?? Math.ceil((current + 1) / 30) * 30
  const progressPct = Math.max(0, Math.min(100, Math.round((current / nextMilestone) * 100)))

  let tierLabel = '刚起步'
  if (current >= 30) tierLabel = '稳定王者'
  else if (current >= 14) tierLabel = '高燃坚持'
  else if (current >= 7) tierLabel = '渐入佳境'
  else if (current >= 3) tierLabel = '小有节奏'

  return { current, best, progressPct, nextMilestone, tierLabel }
}

export function formatStreakDaysText(days: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(days) ? days : 0))
  return safe === 0 ? '今日待打卡' : `已连续 ${safe} 天`
}
