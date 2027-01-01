/**
 * 每周研学复盘 Markdown 生成器
 * 将学习指标汇总格式化为可直接粘贴至 Obsidian 的周报
 */

export interface MetricSummary {
  primaryText: string
  secondaryText: string
  scorePct: number
  healthy: boolean
}

export function estimateReadingMinutes(textLength: number, formulaCount = 0): number {
  const chars = Math.max(0, Number.isFinite(textLength) ? textLength : 0)
  const formulas = Math.max(0, Number.isFinite(formulaCount) ? formulaCount : 0)
  return Math.max(1, Math.ceil(chars / 320 + formulas * 0.4))
}

export function buildMetricSummary(
  value: number,
  threshold = 100,
  unit = '',
): MetricSummary {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0)
  const safeTh = Math.max(1, Number.isFinite(threshold) ? threshold : 100)
  const scorePct = Math.max(0, Math.min(100, Math.round((safeVal / safeTh) * 100)))
  return {
    primaryText: `${safeVal}${unit}`,
    secondaryText: `目标 ${safeTh}${unit} · ${scorePct}%`,
    scorePct,
    healthy: safeVal >= safeTh,
  }
}
