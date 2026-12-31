/**
 * 移动端返回顶部悬浮按钮与阅读进度计算引擎（纯函数）
 */

export function computeScrollTopFabState(input: {
  scrollY: number
  scrollHeight: number
  clientHeight: number
  thresholdPx?: number
}): {
  visible: boolean
  readProgressPct: number
} {
  const scrollY = Number.isFinite(input.scrollY) ? Math.max(0, input.scrollY) : 0
  const scrollHeight = Number.isFinite(input.scrollHeight) ? Math.max(0, input.scrollHeight) : 0
  const clientHeight = Number.isFinite(input.clientHeight) ? Math.max(0, input.clientHeight) : 0
  const threshold = Number.isFinite(input.thresholdPx) && input.thresholdPx! > 0 ? input.thresholdPx! : 380

  const scrollable = Math.max(0, scrollHeight - clientHeight)
  const readProgressPct =
    scrollable > 0 ? Math.max(0, Math.min(100, Math.round((scrollY / scrollable) * 100))) : 0

  return {
    visible: scrollY >= threshold,
    readProgressPct,
  }
}
