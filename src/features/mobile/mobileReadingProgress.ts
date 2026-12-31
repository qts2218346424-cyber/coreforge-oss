export interface ReadingProgressInput {
  scrollY: number
  viewportHeight: number
  documentHeight: number
  minScrollablePx?: number
}

export interface ReadingProgressState {
  visible: boolean
  percent: number
}

export function computeMobileReadingProgress(
  input: ReadingProgressInput,
): ReadingProgressState {
  const scrollY = Number.isFinite(input.scrollY) ? Math.max(0, input.scrollY) : 0
  const vh = Number.isFinite(input.viewportHeight) ? Math.max(0, input.viewportHeight) : 0
  const dh = Number.isFinite(input.documentHeight) ? Math.max(0, input.documentHeight) : 0
  const minScrollable = Math.max(0, input.minScrollablePx ?? 240)

  const maxScroll = Math.max(0, dh - vh)
  if (maxScroll < minScrollable || scrollY <= 12) {
    return { visible: false, percent: 0 }
  }

  const raw = (scrollY / maxScroll) * 100
  const percent = Math.min(100, Math.max(0, Math.round(raw * 10) / 10))
  return {
    visible: true,
    percent,
  }
}

export function formatReadingProgressLabel(percent: number): string {
  const safe = Number.isFinite(percent)
    ? Math.min(100, Math.max(0, Math.round(percent)))
    : 0
  return `已读 ${safe}%`
}
