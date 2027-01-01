/**
 * 刷题节奏与题均耗时告警条
 * 评估当前题均用时与目标配速的偏差，给出稳健/偏慢/超速三档建议
 */

export type PaceStatus = 'fast' | 'steady' | 'slow'

export interface PaceEvaluation {
  avgValue: number
  ratio: number
  status: PaceStatus
  label: string
  hint: string
}

export function evaluatePace(
  actual: number,
  target: number,
  count = 1,
): PaceEvaluation {
  const safeCount = Math.max(1, Math.floor(Number.isFinite(count) ? count : 1))
  const safeTarget = Math.max(1, Number.isFinite(target) ? target : 1)
  const safeActual = Math.max(0, Number.isFinite(actual) ? actual : 0)
  const avgValue = Math.round((safeActual / safeCount) * 10) / 10
  const ratio = Math.round((avgValue / safeTarget) * 100) / 100

  if (ratio <= 0.85) {
    return {
      avgValue,
      ratio,
      status: 'fast',
      label: '节奏领先',
      hint: '当前效率领先目标配速，注意复查细节避免粗心失分',
    }
  }
  if (ratio <= 1.2) {
    return {
      avgValue,
      ratio,
      status: 'steady',
      label: '节奏稳健',
      hint: '处于理想配速区间，保持当前专注节奏',
    }
  }
  return {
    avgValue,
    ratio,
    status: 'slow',
    label: '建议提速',
    hint: '已超出目标配速，可先标记难题并优先完成稳拿分项',
  }
}

export function computeBackoffDelayMs(
  attempt: number,
  baseMs = 300,
  capMs = 8000,
): number {
  const safeAttempt = Math.max(0, Math.floor(Number.isFinite(attempt) ? attempt : 0))
  const safeBase = Math.max(50, Number.isFinite(baseMs) ? baseMs : 300)
  const safeCap = Math.max(safeBase, Number.isFinite(capMs) ? capMs : 8000)
  return Math.min(safeCap, Math.round(safeBase * Math.pow(2, safeAttempt)))
}
