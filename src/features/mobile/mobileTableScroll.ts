export interface TableScrollMetrics {
  scrollLeft: number
  scrollWidth: number
  clientWidth: number
}

export interface MobileTableScrollState {
  overflowed: boolean
  canScrollLeft: boolean
  canScrollRight: boolean
  scrollPercent: number
}

export function computeMobileTableScrollState(
  metrics: TableScrollMetrics,
  tolerancePx: number = 4,
): MobileTableScrollState {
  const scrollLeft = Number.isFinite(metrics.scrollLeft) ? Math.max(0, metrics.scrollLeft) : 0
  const scrollWidth = Number.isFinite(metrics.scrollWidth) ? Math.max(0, metrics.scrollWidth) : 0
  const clientWidth = Number.isFinite(metrics.clientWidth) ? Math.max(0, metrics.clientWidth) : 0
  const tol = Math.max(0, tolerancePx)

  const maxScroll = Math.max(0, scrollWidth - clientWidth)
  const overflowed = maxScroll > tol

  if (!overflowed) {
    return {
      overflowed: false,
      canScrollLeft: false,
      canScrollRight: false,
      scrollPercent: 0,
    }
  }

  const canScrollLeft = scrollLeft > tol
  const canScrollRight = maxScroll - scrollLeft > tol
  const scrollPercent = Math.min(100, Math.max(0, Math.round((scrollLeft / maxScroll) * 100)))

  return {
    overflowed,
    canScrollLeft,
    canScrollRight,
    scrollPercent,
  }
}

export function getMobileTableDensityClass(compact: boolean): string {
  return compact ? 'text-[11px] leading-snug [&_td]:!px-1.5 [&_td]:!py-1 [&_th]:!px-1.5 [&_th]:!py-1' : ''
}
