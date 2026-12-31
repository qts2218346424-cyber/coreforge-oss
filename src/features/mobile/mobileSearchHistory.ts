export const MOBILE_SEARCH_HISTORY_KEY = 'cf_mobile_search_history_v1'
export const MAX_MOBILE_SEARCH_HISTORY = 8
export const MAX_MOBILE_SEARCH_TERM_LEN = 40
export const DEFAULT_HOT_SEARCH_TERMS = ['408', '护眼', '错题本', '真题', '随手记']

export interface QuickSearchChip {
  label: string
  kind: 'history' | 'hot'
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function normalizeSearchTerm(raw: string): string {
  const collapsed = String(raw ?? '').trim().replace(/\s+/g, ' ')
  if (!collapsed) return ''
  return collapsed.slice(0, MAX_MOBILE_SEARCH_TERM_LEN)
}

export function recordSearchTerm(
  history: readonly string[],
  raw: string,
  maxItems: number = MAX_MOBILE_SEARCH_HISTORY,
): string[] {
  const term = normalizeSearchTerm(raw)
  const cap = Math.max(0, Math.floor(maxItems))
  if (!term) return history.slice(0, cap)
  const next = [term, ...history.filter((item) => item !== term)]
  return next.slice(0, cap)
}

export function removeSearchTerm(history: readonly string[], term: string): string[] {
  const target = normalizeSearchTerm(term)
  return history.filter((item) => item !== target)
}

export function buildQuickSearchChips(
  history: readonly string[],
  hotTerms: readonly string[] = DEFAULT_HOT_SEARCH_TERMS,
  limit: number = MAX_MOBILE_SEARCH_HISTORY,
): QuickSearchChip[] {
  const cap = Math.max(0, Math.floor(limit))
  const seen = new Set<string>()
  const chips: QuickSearchChip[] = []

  for (const raw of history) {
    if (chips.length >= cap) break
    const label = normalizeSearchTerm(raw)
    if (!label || seen.has(label)) continue
    seen.add(label)
    chips.push({ label, kind: 'history' })
  }

  for (const raw of hotTerms) {
    if (chips.length >= cap) break
    const label = normalizeSearchTerm(raw)
    if (!label || seen.has(label)) continue
    seen.add(label)
    chips.push({ label, kind: 'hot' })
  }

  return chips
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadMobileSearchHistory(storage?: StorageLike | null): string[] {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return []
  try {
    const raw = target.getItem(MOBILE_SEARCH_HISTORY_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const deduped: string[] = []
    const seen = new Set<string>()
    for (const entry of parsed) {
      if (typeof entry !== 'string') continue
      const normalized = normalizeSearchTerm(entry)
      if (!normalized || seen.has(normalized)) continue
      seen.add(normalized)
      deduped.push(normalized)
      if (deduped.length >= MAX_MOBILE_SEARCH_HISTORY) break
    }
    return deduped
  } catch {
    return []
  }
}

export function saveMobileSearchHistory(
  history: readonly string[],
  storage?: StorageLike | null,
): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    const cleaned = history
      .map((item) => normalizeSearchTerm(item))
      .filter(Boolean)
      .slice(0, MAX_MOBILE_SEARCH_HISTORY)
    target.setItem(MOBILE_SEARCH_HISTORY_KEY, JSON.stringify(cleaned))
    return true
  } catch {
    return false
  }
}
