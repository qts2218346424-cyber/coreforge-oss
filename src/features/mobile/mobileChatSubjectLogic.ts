/**
 * 对话学科上下文切换条
 * 支持通用/408/数学/英语/政治学科快捷切换与提示词前缀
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
