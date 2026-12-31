/**
 * 移动端原生下拉刷新阻尼与状态机引擎（纯函数）
 */

export type PullToRefreshState = 'idle' | 'pulling' | 'armed' | 'refreshing'

export interface PullPhaseResult {
  state: PullToRefreshState
  progress: number
  label: string
}

export function computePullDistance(rawDeltaY: number, maxPullPx = 110): number {
  if (!Number.isFinite(rawDeltaY) || rawDeltaY <= 0) return 0
  const cap = Number.isFinite(maxPullPx) && maxPullPx > 0 ? maxPullPx : 110
  const damped = cap * (1 - Math.exp(-rawDeltaY / 140))
  return Math.round(damped * 10) / 10
}

export function shouldTriggerRefresh(pullDistancePx: number, thresholdPx = 64): boolean {
  if (!Number.isFinite(pullDistancePx)) return false
  const threshold = Number.isFinite(thresholdPx) && thresholdPx > 0 ? thresholdPx : 64
  return pullDistancePx >= threshold
}

export function resolvePullPhase(input: {
  pullDistancePx: number
  thresholdPx?: number
  isRefreshing?: boolean
}): PullPhaseResult {
  if (input.isRefreshing) {
    return { state: 'refreshing', progress: 1, label: '正在同步数据…' }
  }
  const dist = Number.isFinite(input.pullDistancePx) ? Math.max(0, input.pullDistancePx) : 0
  const threshold =
    typeof input.thresholdPx === 'number' && Number.isFinite(input.thresholdPx) && input.thresholdPx > 0
      ? input.thresholdPx
      : 64
  if (dist <= 0) {
    return { state: 'idle', progress: 0, label: '' }
  }
  const progress = Math.min(1, Math.round((dist / threshold) * 100) / 100)
  if (dist >= threshold) {
    return { state: 'armed', progress: 1, label: '松开立即刷新' }
  }
  return { state: 'pulling', progress, label: '下拉刷新' }
}
