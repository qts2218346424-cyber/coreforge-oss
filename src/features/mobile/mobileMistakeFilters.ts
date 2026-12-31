export interface MistakeItemLike {
  errorType?: string | null
  reason?: string | null
}

export interface MistakeFilterItem {
  reason: string
  count: number
  isAll: boolean
}

export function buildMistakeReasonChips(
  items: readonly MistakeItemLike[],
  options: readonly string[],
): MistakeFilterItem[] {
  const optionSet = new Set(options)
  const counts = new Map<string, number>()

  for (const item of items) {
    const raw = String(item?.errorType ?? item?.reason ?? '').trim()
    if (!raw || raw === '全部' || !optionSet.has(raw)) continue
    counts.set(raw, (counts.get(raw) ?? 0) + 1)
  }

  const others = options
    .filter((opt) => opt !== '全部')
    .map((opt, idx) => ({
      reason: opt,
      count: counts.get(opt) ?? 0,
      isAll: false,
      idx,
    }))
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.idx - b.idx))
    .map(({ reason, count, isAll }) => ({ reason, count, isAll }))

  if (optionSet.has('全部')) {
    return [{ reason: '全部', count: items.length, isAll: true }, ...others]
  }
  return others
}

export function formatMistakeFilterSummary(
  activeReason: string,
  visibleCount: number,
  totalCount: number,
): string {
  const vis = Math.max(0, Math.floor(visibleCount))
  const tot = Math.max(0, Math.floor(totalCount))
  const reason = String(activeReason ?? '').trim() || '全部'
  if (reason === '全部') {
    return `全部错题 · 共 ${tot} 题`
  }
  return `当前「${reason}」· ${vis} / ${tot} 题`
}
