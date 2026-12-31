/**
 * 移动端单行横滑筛选胶囊条逻辑引擎（纯函数）
 */

export function toggleFilterChip(
  selectedIds: ReadonlyArray<string>,
  id: string,
  multiSelect = false,
  resetId = 'all'
): string[] {
  const safeId = String(id || '').trim()
  if (!safeId) return [...selectedIds]
  if (safeId === resetId) return [resetId]

  if (!multiSelect) {
    return [safeId]
  }

  const withoutReset = selectedIds.filter((x) => x !== resetId)
  if (withoutReset.includes(safeId)) {
    const next = withoutReset.filter((x) => x !== safeId)
    return next.length > 0 ? next : [resetId]
  }
  return [...withoutReset, safeId]
}

export function buildFilterSummaryText(
  selectedIds: ReadonlyArray<string>,
  labelMap: Record<string, string>,
  allLabel = '全部'
): string {
  const valid = selectedIds.filter((id) => id && id !== 'all')
  if (valid.length === 0) return allLabel
  const labels = valid.map((id) => labelMap[id] || id)
  return labels.length <= 2 ? labels.join(' · ') : `${labels[0]} 等 ${labels.length} 项`
}

export function hasActiveMobileFilters(
  selectedIds: ReadonlyArray<string>,
  defaultId = 'all'
): boolean {
  return selectedIds.some((id) => id && id !== defaultId)
}
