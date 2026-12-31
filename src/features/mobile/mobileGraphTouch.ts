/**
 * 移动端知识图谱双指缩放与视角控制计算引擎（纯函数）
 */

export function clampGraphZoom(scale: number, min = 0.35, max = 2.8): number {
  if (!Number.isFinite(scale)) return 1
  const safeMin = Number.isFinite(min) && min > 0 ? min : 0.35
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : 2.8
  return Math.round(Math.max(safeMin, Math.min(safeMax, scale)) * 100) / 100
}

export function stepGraphZoom(scale: number, factor: number): number {
  const base = clampGraphZoom(scale)
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1
  return clampGraphZoom(base * safeFactor)
}

export function computePinchScale(
  initialDist: number,
  currentDist: number,
  startScale: number
): number {
  if (!Number.isFinite(initialDist) || initialDist <= 0) return clampGraphZoom(startScale)
  if (!Number.isFinite(currentDist) || currentDist <= 0) return clampGraphZoom(startScale)
  return clampGraphZoom(clampGraphZoom(startScale) * (currentDist / initialDist))
}

export function formatGraphZoomPct(scale: number): string {
  return `${Math.round(clampGraphZoom(scale) * 100)}%`
}
