export interface HistoryEraRange {
  id: string
  label: string
  startYear: number
  endYear: number
}

export interface MobileHistoryEraBucket extends HistoryEraRange {
  targetYear: number
  count: number
}

export const MOBILE_HISTORY_ERA_RANGES: readonly HistoryEraRange[] = [
  { id: 'late-qing', label: '晚清', startYear: 1839, endYear: 1911 },
  { id: 'early-roc', label: '民国', startYear: 1912, endYear: 1920 },
  { id: 'revolution', label: '建党革命', startYear: 1921, endYear: 1948 },
  { id: 'socialist', label: '建设探索', startYear: 1949, endYear: 1977 },
  { id: 'reform', label: '改革开放', startYear: 1978, endYear: 2011 },
  { id: 'new-era', label: '新时代', startYear: 2012, endYear: 2030 },
]

export function findActiveHistoryEraId(year: number): string {
  for (const range of MOBILE_HISTORY_ERA_RANGES) {
    if (year >= range.startYear && year <= range.endYear) return range.id
  }
  if (year < MOBILE_HISTORY_ERA_RANGES[0].startYear) return MOBILE_HISTORY_ERA_RANGES[0].id
  return MOBILE_HISTORY_ERA_RANGES[MOBILE_HISTORY_ERA_RANGES.length - 1].id
}

export function buildHistoryEraBuckets(years: readonly number[]): MobileHistoryEraBucket[] {
  const uniqueSorted = Array.from(new Set(years.filter((y) => Number.isFinite(y)))).sort(
    (a, b) => a - b,
  )
  const buckets: MobileHistoryEraBucket[] = []

  for (const range of MOBILE_HISTORY_ERA_RANGES) {
    const matched = uniqueSorted.filter((y) => y >= range.startYear && y <= range.endYear)
    if (matched.length === 0) continue
    buckets.push({
      ...range,
      targetYear: matched[0],
      count: matched.length,
    })
  }

  return buckets
}

export function stepHistoryEraTargetYear(
  buckets: readonly MobileHistoryEraBucket[],
  currentYear: number,
  direction: 'prev' | 'next',
): number | null {
  if (buckets.length === 0) return null
  if (buckets.length === 1) return buckets[0].targetYear
  const activeId = findActiveHistoryEraId(currentYear)
  const idx = buckets.findIndex((b) => b.id === activeId)
  const safeIdx = idx >= 0 ? idx : 0
  const delta = direction === 'next' ? 1 : -1
  const nextIdx = (safeIdx + delta + buckets.length) % buckets.length
  return buckets[nextIdx].targetYear
}
