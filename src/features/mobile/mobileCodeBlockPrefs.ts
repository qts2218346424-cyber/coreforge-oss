export type MobileCodeFontSize = 'sm' | 'md' | 'lg'

export interface MobileCodeBlockState {
  wrap: boolean
  fontSize: MobileCodeFontSize
}

const FONT_ORDER: readonly MobileCodeFontSize[] = ['sm', 'md', 'lg']

const FONT_LABELS: Record<MobileCodeFontSize, string> = {
  sm: '小',
  md: '中',
  lg: '大',
}

const FONT_CLASSES: Record<MobileCodeFontSize, string> = {
  sm: 'text-[10.5px]',
  md: 'text-[11.5px]',
  lg: 'text-[13px]',
}

export function cycleMobileCodeFontSize(current: MobileCodeFontSize): MobileCodeFontSize {
  const idx = FONT_ORDER.indexOf(current)
  const nextIdx = idx >= 0 ? (idx + 1) % FONT_ORDER.length : 0
  return FONT_ORDER[nextIdx]
}

export function getMobileCodeFontLabel(size: MobileCodeFontSize): string {
  return FONT_LABELS[size] ?? FONT_LABELS.md
}

export function getMobileCodeContentClasses(state: MobileCodeBlockState): string {
  const fontCls = FONT_CLASSES[state.fontSize] ?? FONT_CLASSES.md
  const wrapCls = state.wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
  return `${fontCls} ${wrapCls}`
}

export function describeCodeLength(lineCount: number): string {
  const lines = Number.isFinite(lineCount) ? Math.max(0, Math.floor(lineCount)) : 0
  if (lines <= 10) return '短片段'
  if (lines <= 40) return '中等代码'
  return '长代码'
}
