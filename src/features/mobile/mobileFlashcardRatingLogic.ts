/**
 * 闪卡四档评分底部操作坞
 * 依据当前间隔天数预览重来/困难/良好/简单下次复习间隔
 */

export interface QuickChipItem {
  id: string
  label: string
  count: number
}

export function normalizeChipLabels(raw: readonly string[], maxItems = 12): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const cap = Math.max(1, Math.floor(maxItems))
  for (const item of raw) {
    const clean = (item || '').trim()
    if (!clean) continue
    const key = clean.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(clean)
    if (out.length >= cap) break
  }
  return out
}

export function sortChipsByCount(items: readonly QuickChipItem[]): QuickChipItem[] {
  return items
    .slice()
    .sort((a, b) => (b.count - a.count) || a.label.localeCompare(b.label, 'zh-CN'))
}

export function truncateChipLabel(label: string, maxLen = 14): string {
  const clean = (label || '').trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`
}
