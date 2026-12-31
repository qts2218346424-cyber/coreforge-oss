/**
 * 移动端单手拇指区悬浮操作栏布局计算引擎（纯函数）
 */

export type ThumbDockLayoutMode = 'single' | 'split' | 'triple'

export interface ThumbDockLayoutInput {
  hasBottomNav: boolean
  keyboardOpen: boolean
  actionCount: number
}

export interface ThumbDockLayoutResult {
  visible: boolean
  bottomOffsetCss: string
  buttonMinHeightPx: number
  layoutMode: ThumbDockLayoutMode
}

export function computeThumbDockLayout(input: ThumbDockLayoutInput): ThumbDockLayoutResult {
  const count = Number.isFinite(input.actionCount) ? Math.max(0, Math.floor(input.actionCount)) : 0
  if (count <= 0) {
    return {
      visible: false,
      bottomOffsetCss: '0px',
      buttonMinHeightPx: 44,
      layoutMode: 'single',
    }
  }

  const layoutMode: ThumbDockLayoutMode = count === 1 ? 'single' : count === 2 ? 'split' : 'triple'
  const bottomOffsetCss = input.keyboardOpen
    ? 'calc(var(--cf-kb-inset, 0px) + 0.5rem)'
    : input.hasBottomNav
      ? 'calc(var(--cf-mobile-bottom-offset, 4.25rem) + 0.5rem)'
      : 'max(0.75rem, env(safe-area-inset-bottom, 0px))'

  return {
    visible: true,
    bottomOffsetCss,
    buttonMinHeightPx: 44,
    layoutMode,
  }
}
