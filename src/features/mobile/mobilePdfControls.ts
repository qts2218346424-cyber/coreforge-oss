/**
 * 移动端 PDF 原卷单手控制条纯计算引擎
 */

export function clampPdfPage(page: number, totalPages: number): number {
  const total = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1
  const safe = Number.isFinite(page) ? Math.floor(page) : 1
  return Math.max(1, Math.min(total, safe))
}

export function stepPdfZoom(
  currentPct: number,
  deltaPct: number,
  minPct = 50,
  maxPct = 220
): number {
  const base = Number.isFinite(currentPct) ? currentPct : 100
  const delta = Number.isFinite(deltaPct) ? deltaPct : 0
  const min = Number.isFinite(minPct) ? Math.max(25, minPct) : 50
  const max = Number.isFinite(maxPct) ? Math.max(min, maxPct) : 220
  return Math.round(Math.max(min, Math.min(max, base + delta)))
}

export function computePdfReadingProgress(
  currentPage: number,
  totalPages: number
): { percent: number; label: string } {
  const total = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1
  const page = clampPdfPage(currentPage, total)
  const percent = Math.round((page / total) * 100)
  return {
    percent,
    label: `第 ${page} / ${total} 页 · ${percent}%`,
  }
}
