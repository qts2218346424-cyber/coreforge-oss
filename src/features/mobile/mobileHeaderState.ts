/**
 * 移动端吸顶子页眉滚动折叠状态计算引擎（纯函数）
 */

export type HeaderScrollDirection = 'up' | 'down' | 'idle'
export type HeaderBlurLevel = 'none' | 'sm' | 'md'

export interface MobileHeaderState {
  isCompact: boolean
  showSubtitle: boolean
  backdropBlurLevel: HeaderBlurLevel
  scrollDirection: HeaderScrollDirection
}

export function computeMobileHeaderState(input: {
  scrollY: number
  prevScrollY: number
  compactThresholdPx?: number
}): MobileHeaderState {
  const scrollY = Number.isFinite(input.scrollY) ? Math.max(0, input.scrollY) : 0
  const prevScrollY = Number.isFinite(input.prevScrollY) ? Math.max(0, input.prevScrollY) : 0
  const threshold =
    Number.isFinite(input.compactThresholdPx) && input.compactThresholdPx! > 0
      ? input.compactThresholdPx!
      : 36

  const diff = scrollY - prevScrollY
  const scrollDirection: HeaderScrollDirection =
    Math.abs(diff) < 2 ? 'idle' : diff > 0 ? 'down' : 'up'

  if (scrollY <= 8) {
    return {
      isCompact: false,
      showSubtitle: true,
      backdropBlurLevel: 'none',
      scrollDirection,
    }
  }
  if (scrollY >= threshold) {
    return {
      isCompact: true,
      showSubtitle: false,
      backdropBlurLevel: 'md',
      scrollDirection,
    }
  }
  return {
    isCompact: false,
    showSubtitle: true,
    backdropBlurLevel: 'sm',
    scrollDirection,
  }
}
