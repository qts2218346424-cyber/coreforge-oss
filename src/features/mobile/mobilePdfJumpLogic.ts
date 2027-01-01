/**
 * PDF 原卷页码快跳条
 * 校验并裁剪目标页码输入，计算上一页/下一页边界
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
