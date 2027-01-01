/**
 * 导师联系邮件自检卡
 * 核查主题/称呼/简历/科研匹配要素完整度
 */

export interface ProgressSnapshot {
  done: number
  total: number
  remaining: number
  percent: number
  isComplete: boolean
  label: string
}

export function buildProgressSnapshot(doneRaw: number, totalRaw: number): ProgressSnapshot {
  const total = Math.max(0, Math.floor(Number.isFinite(totalRaw) ? totalRaw : 0))
  const done = Math.max(0, Math.min(total, Math.floor(Number.isFinite(doneRaw) ? doneRaw : 0)))
  const remaining = Math.max(0, total - done)
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)
  const isComplete = total > 0 && done >= total
  const label = isComplete ? '已全部完成' : `${done} / ${total} (${percent}%)`
  return { done, total, remaining, percent, isComplete, label }
}

export function clampStepIndex(index: number, totalSteps: number): number {
  const safeTotal = Math.max(1, Math.floor(Number.isFinite(totalSteps) ? totalSteps : 1))
  const safeIdx = Math.floor(Number.isFinite(index) ? index : 0)
  return Math.max(0, Math.min(safeTotal - 1, safeIdx))
}
