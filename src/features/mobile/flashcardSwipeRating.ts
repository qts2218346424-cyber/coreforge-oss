/**
 * 移动端闪卡左右滑动评分与待复习汇总引擎（纯函数）
 */

export type FlashcardSwipeOutcome = 'none' | 'again' | 'good'

export function evaluateFlashcardSwipe(input: {
  deltaX: number
  thresholdPx?: number
}): {
  outcome: FlashcardSwipeOutcome
  rotationDeg: number
  progress: number
  label: string
} {
  const dx = Number.isFinite(input.deltaX) ? input.deltaX : 0
  const threshold = Number.isFinite(input.thresholdPx) && input.thresholdPx! > 0 ? input.thresholdPx! : 84
  const progress = Math.min(1, Math.round((Math.abs(dx) / threshold) * 100) / 100)
  const rotationDeg = Math.round(Math.max(-12, Math.min(12, (dx / threshold) * 10)) * 10) / 10

  if (dx <= -threshold) {
    return { outcome: 'again', rotationDeg, progress: 1, label: '松开标记：需重来' }
  }
  if (dx >= threshold) {
    return { outcome: 'good', rotationDeg, progress: 1, label: '松开标记：已记住' }
  }
  if (dx < -12) {
    return { outcome: 'none', rotationDeg, progress, label: '左滑重来' }
  }
  if (dx > 12) {
    return { outcome: 'none', rotationDeg, progress, label: '右滑记住' }
  }
  return { outcome: 'none', rotationDeg: 0, progress: 0, label: '' }
}

export function summarizeDueDeckMobile(
  cards: ReadonlyArray<{
    nextReviewAt?: string | number | null
    nextReview?: string | number | null
    dueAt?: string | number | null
  }>,
  nowMs = Date.now()
): { total: number; dueNow: number; statusLabel: string } {
  const total = cards.length
  if (total === 0) {
    return { total: 0, dueNow: 0, statusLabel: '暂无闪卡' }
  }
  const dueNow = cards.filter((c) => {
    const raw = c.nextReviewAt ?? c.dueAt ?? c.nextReview
    if (raw === null || raw === undefined || raw === '') return true
    const ts = typeof raw === 'number' ? raw : new Date(raw).getTime()
    return Number.isNaN(ts) || ts <= nowMs
  }).length
  return {
    total,
    dueNow,
    statusLabel: dueNow > 0 ? `待复习 ${dueNow} / ${total} 张` : `今日 ${total} 张已全部掌握`,
  }
}
