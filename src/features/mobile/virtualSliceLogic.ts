/**
 * 长列表虚拟窗口切片计算器
 * 根据滚动偏移、视口高度与行高计算可见起止索引与占位高
 */

export interface VirtualSliceRange {
  startIndex: number
  endIndex: number
  paddingTop: number
  paddingBottom: number
}

export function computeVirtualSlice(
  totalItems: number,
  scrollTop: number,
  viewportHeight: number,
  itemHeight: number,
  overscan = 3,
): VirtualSliceRange {
  const safeTotal = Math.max(0, Math.floor(totalItems))
  const safeRow = Math.max(1, itemHeight)
  const safeViewport = Math.max(0, viewportHeight)
  const safeScroll = Math.max(0, scrollTop)
  const safeOver = Math.max(0, Math.floor(overscan))

  if (safeTotal === 0) {
    return { startIndex: 0, endIndex: 0, paddingTop: 0, paddingBottom: 0 }
  }

  const rawStart = Math.floor(safeScroll / safeRow)
  const visibleCount = Math.ceil(safeViewport / safeRow)
  const startIndex = Math.max(0, rawStart - safeOver)
  const endIndex = Math.min(safeTotal, rawStart + visibleCount + safeOver)

  return {
    startIndex,
    endIndex,
    paddingTop: startIndex * safeRow,
    paddingBottom: Math.max(0, (safeTotal - endIndex) * safeRow),
  }
}
