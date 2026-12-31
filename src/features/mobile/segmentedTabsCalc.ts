/**
 * 移动端横向吸附分段胶囊栏计算引擎（纯函数）
 */

export interface ScrollEdgeState {
  isScrollable: boolean
  showLeftFade: boolean
  showRightFade: boolean
}

export function computeScrollEdges(input: {
  scrollLeft: number
  scrollWidth: number
  clientWidth: number
  tolerancePx?: number
}): ScrollEdgeState {
  const sw = Number.isFinite(input.scrollWidth) ? Math.max(0, input.scrollWidth) : 0
  const cw = Number.isFinite(input.clientWidth) ? Math.max(0, input.clientWidth) : 0
  const sl = Number.isFinite(input.scrollLeft) ? Math.max(0, input.scrollLeft) : 0
  const tol = Number.isFinite(input.tolerancePx) ? Math.max(0, input.tolerancePx!) : 2

  const isScrollable = sw > cw + tol
  if (!isScrollable) {
    return { isScrollable: false, showLeftFade: false, showRightFade: false }
  }
  return {
    isScrollable: true,
    showLeftFade: sl > tol,
    showRightFade: sl + cw < sw - tol,
  }
}

export function computeCenterScrollLeft(input: {
  itemLeft: number
  itemWidth: number
  containerWidth: number
  maxScrollLeft: number
}): number {
  const itemLeft = Number.isFinite(input.itemLeft) ? input.itemLeft : 0
  const itemWidth = Number.isFinite(input.itemWidth) ? Math.max(0, input.itemWidth) : 0
  const containerWidth = Number.isFinite(input.containerWidth) ? Math.max(0, input.containerWidth) : 0
  const maxScrollLeft = Number.isFinite(input.maxScrollLeft) ? Math.max(0, input.maxScrollLeft) : 0

  const target = itemLeft + itemWidth / 2 - containerWidth / 2
  return Math.round(Math.max(0, Math.min(maxScrollLeft, target)))
}

export function stepTabIndex(
  currentIndex: number,
  delta: -1 | 1,
  total: number,
  wrap = true
): number {
  const safeTotal = Math.floor(Number(total) || 0)
  if (safeTotal <= 0) return 0
  const safeCur = Math.max(0, Math.min(safeTotal - 1, Math.floor(Number(currentIndex) || 0)))
  const raw = safeCur + delta
  if (wrap) {
    return ((raw % safeTotal) + safeTotal) % safeTotal
  }
  return Math.max(0, Math.min(safeTotal - 1, raw))
}
