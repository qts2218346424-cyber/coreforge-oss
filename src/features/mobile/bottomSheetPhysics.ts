/**
 * 移动端原生底部手势抽屉物理引擎（纯函数，无 DOM 依赖）
 */

export function computeSheetDragOffset(deltaY: number, maxUpwardPull = 28): number {
  if (!Number.isFinite(deltaY)) return 0
  if (deltaY >= 0) return Math.round(deltaY * 10) / 10
  const cap = Math.max(0, Number.isFinite(maxUpwardPull) ? maxUpwardPull : 28)
  if (cap === 0) return 0
  const damped = cap * (1 - Math.exp(deltaY / 90))
  return -Math.round(damped * 10) / 10
}

export interface DismissDecisionInput {
  offsetY: number
  velocityPxPerMs: number
  sheetHeight: number
  distanceThresholdRatio?: number
  velocityThreshold?: number
  minVelocityDistancePx?: number
}

export function shouldDismissBottomSheet(input: DismissDecisionInput): boolean {
  const offsetY = Number.isFinite(input.offsetY) ? input.offsetY : 0
  const velocity = Number.isFinite(input.velocityPxPerMs) ? input.velocityPxPerMs : 0
  const sheetHeight = Number.isFinite(input.sheetHeight) && input.sheetHeight > 0 ? input.sheetHeight : 480
  const ratio =
    typeof input.distanceThresholdRatio === 'number' && Number.isFinite(input.distanceThresholdRatio)
      ? Math.max(0.05, Math.min(0.9, input.distanceThresholdRatio))
      : 0.28
  const velocityThreshold =
    typeof input.velocityThreshold === 'number' && Number.isFinite(input.velocityThreshold)
      ? Math.max(0.1, input.velocityThreshold)
      : 0.55
  const minVelocityDist =
    typeof input.minVelocityDistancePx === 'number' && Number.isFinite(input.minVelocityDistancePx)
      ? Math.max(0, input.minVelocityDistancePx)
      : 24

  if (offsetY <= 0) return false
  if (offsetY >= sheetHeight * ratio) return true
  if (velocity >= velocityThreshold && offsetY >= minVelocityDist) return true
  return false
}

export function computeBackdropOpacity(
  offsetY: number,
  sheetHeight: number,
  baseOpacity = 1
): number {
  const base = Number.isFinite(baseOpacity) ? Math.max(0, Math.min(1, baseOpacity)) : 1
  const safeOffset = Number.isFinite(offsetY) ? Math.max(0, offsetY) : 0
  const safeHeight = Number.isFinite(sheetHeight) && sheetHeight > 0 ? sheetHeight : 480
  const progress = Math.min(1, safeOffset / safeHeight)
  const opacity = base * (1 - progress * 0.85)
  return Math.round(Math.max(0.15 * base, opacity) * 1000) / 1000
}
