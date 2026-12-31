/**
 * 移动端横向溢出滑动提示状态计算引擎（纯函数）
 */

export interface HorizontalHintState {
  isOverflowing: boolean
  showHintPill: boolean
  scrollProgressPct: number
  atStart: boolean
  atEnd: boolean
}

export function evaluateHorizontalHint(input: {
  scrollLeft: number
  scrollWidth: number
  clientWidth: number
  dismissed?: boolean
  overflowThresholdPx?: number
}): HorizontalHintState {
  const sw = Number.isFinite(input.scrollWidth) ? Math.max(0, input.scrollWidth) : 0
  const cw = Number.isFinite(input.clientWidth) ? Math.max(0, input.clientWidth) : 0
  const sl = Number.isFinite(input.scrollLeft) ? Math.max(0, input.scrollLeft) : 0
  const threshold =
    Number.isFinite(input.overflowThresholdPx) && input.overflowThresholdPx! >= 0
      ? input.overflowThresholdPx!
      : 8

  const maxScroll = Math.max(0, sw - cw)
  const isOverflowing = maxScroll > threshold
  if (!isOverflowing) {
    return {
      isOverflowing: false,
      showHintPill: false,
      scrollProgressPct: 0,
      atStart: true,
      atEnd: true,
    }
  }

  const clampedSl = Math.min(maxScroll, sl)
  const scrollProgressPct = Math.round((clampedSl / maxScroll) * 100)
  const atStart = clampedSl <= 2
  const atEnd = clampedSl >= maxScroll - 2
  const showHintPill = !input.dismissed && !atEnd

  return {
    isOverflowing: true,
    showHintPill,
    scrollProgressPct,
    atStart,
    atEnd,
  }
}
