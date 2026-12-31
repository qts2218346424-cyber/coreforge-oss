export interface MobileFileQuickChip {
  path: string
  label: string
  folderHint: string
}

export interface MobileFileTreeSummary {
  totalFiles: number
  totalFolders: number
  recentCount: number
  pinnedCount: number
}

export function formatCompactFilePath(
  filePath: string,
  maxLen: number = 14,
): { label: string; folderHint: string } {
  const normalized = String(filePath ?? '').trim().replace(/\\/g, '/')
  if (!normalized) return { label: '未命名', folderHint: '' }
  const segments = normalized.split('/').filter(Boolean)
  const rawName = segments[segments.length - 1] ?? normalized
  const stripped = rawName.replace(/\.(md|markdown|txt)$/i, '')
  const cap = Math.max(4, Math.floor(maxLen))
  const label = stripped.length > cap ? `${stripped.slice(0, cap - 1)}…` : stripped || rawName
  const folderHint = segments.length >= 2 ? segments[segments.length - 2] : ''
  return { label, folderHint }
}

export function buildMobileFileQuickChips(
  pinnedPaths: readonly string[],
  recentPaths: readonly string[],
  limit: number = 6,
): MobileFileQuickChip[] {
  const cap = Math.max(0, Math.floor(limit))
  if (cap === 0) return []
  const seen = new Set<string>()
  const result: MobileFileQuickChip[] = []

  for (const path of [...pinnedPaths, ...recentPaths]) {
    if (result.length >= cap) break
    const clean = String(path ?? '').trim()
    if (!clean || seen.has(clean)) continue
    seen.add(clean)
    const { label, folderHint } = formatCompactFilePath(clean)
    result.push({ path: clean, label, folderHint })
  }

  return result
}

export function summarizeMobileFileTree(
  stats: { files: number; folders: number },
  pinnedCount: number,
  recentCount: number,
): MobileFileTreeSummary {
  const clamp = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0)
  return {
    totalFiles: clamp(stats.files),
    totalFolders: clamp(stats.folders),
    pinnedCount: clamp(pinnedCount),
    recentCount: clamp(recentCount),
  }
}
