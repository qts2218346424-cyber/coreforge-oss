export type MobileSkeletonVariant = 'list' | 'card' | 'article' | 'metrics'

export interface SkeletonBlock {
  id: string
  widthPercent: number
  heightPx: number
  rounded: 'md' | 'xl' | 'full'
}

export function buildMobileSkeletonBlocks(
  variant: MobileSkeletonVariant,
  count: number = 3,
): SkeletonBlock[] {
  const safeCount = Number.isFinite(count)
    ? Math.min(8, Math.max(1, Math.floor(count)))
    : 3
  const blocks: SkeletonBlock[] = []

  for (let i = 0; i < safeCount; i += 1) {
    if (variant === 'list') {
      blocks.push({
        id: `list-${i}`,
        widthPercent: i % 2 === 0 ? 100 : 88,
        heightPx: 52,
        rounded: 'xl',
      })
    } else if (variant === 'card') {
      blocks.push({
        id: `card-${i}`,
        widthPercent: 100,
        heightPx: i === 0 ? 112 : 84,
        rounded: 'xl',
      })
    } else if (variant === 'article') {
      const widths = [68, 100, 92, 96, 74]
      blocks.push({
        id: `article-${i}`,
        widthPercent: widths[i % widths.length],
        heightPx: i === 0 ? 28 : 16,
        rounded: 'md',
      })
    } else {
      blocks.push({
        id: `metrics-${i}`,
        widthPercent: 100,
        heightPx: 68,
        rounded: 'xl',
      })
    }
  }

  return blocks
}

export function getSkeletonAnimationClass(reducedMotion: boolean): string {
  return reducedMotion ? '' : 'animate-pulse'
}

export function estimateSkeletonHeightPx(
  blocks: readonly SkeletonBlock[],
  gapPx: number = 12,
): number {
  if (blocks.length === 0) return 0
  const safeGap = Math.max(0, gapPx)
  const contentHeight = blocks.reduce((acc, b) => acc + Math.max(0, b.heightPx), 0)
  return contentHeight + safeGap * (blocks.length - 1)
}
