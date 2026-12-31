export type DockFontSize = 'xs' | 'compact' | 'comfortable' | 'large'
export type DockPaperTheme = 'auto' | 'light' | 'sepia' | 'dark'

const FONT_SIZE_ORDER: DockFontSize[] = ['xs', 'compact', 'comfortable', 'large']
const PAPER_THEME_ORDER: DockPaperTheme[] = ['auto', 'light', 'sepia', 'dark']

export function cycleReaderFontSize(current: DockFontSize): DockFontSize {
  const idx = FONT_SIZE_ORDER.indexOf(current)
  if (idx === -1) return 'comfortable'
  return FONT_SIZE_ORDER[(idx + 1) % FONT_SIZE_ORDER.length]
}

export function cyclePaperTheme(current: DockPaperTheme): DockPaperTheme {
  const idx = PAPER_THEME_ORDER.indexOf(current)
  if (idx === -1) return 'light'
  return PAPER_THEME_ORDER[(idx + 1) % PAPER_THEME_ORDER.length]
}

export function formatReaderFontLabel(size: DockFontSize): string {
  switch (size) {
    case 'xs':
      return '小号'
    case 'compact':
      return '紧凑'
    case 'comfortable':
      return '舒适'
    case 'large':
      return '大字'
  }
}

export function formatPaperThemeLabel(theme: DockPaperTheme): string {
  switch (theme) {
    case 'auto':
      return '跟随'
    case 'light':
      return '白昼'
    case 'sepia':
      return '护眼'
    case 'dark':
      return '暗夜'
  }
}

export function clampReadProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  const maxScroll = scrollHeight - clientHeight
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 100
  if (!Number.isFinite(scrollTop) || scrollTop <= 0) return 0
  const pct = (scrollTop / maxScroll) * 100
  return Math.max(0, Math.min(100, Math.round(pct)))
}
