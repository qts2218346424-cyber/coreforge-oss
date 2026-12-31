/**
 * 移动端动态视口与软键盘高度指标计算引擎（纯函数）
 */

export interface MobileViewportMetricsInput {
  innerHeight: number
  visualViewportHeight?: number
  visualViewportOffsetTop?: number
  keyboardThresholdPx?: number
}

export interface MobileViewportMetrics {
  innerHeightPx: number
  effectiveViewportHeightPx: number
  keyboardInsetPx: number
  isKeyboardOpen: boolean
}

function normalizePositive(val: unknown, fallback = 0): number {
  const n = Number(val)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.round(n)
}

export function computeMobileViewportMetrics(
  input: MobileViewportMetricsInput
): MobileViewportMetrics {
  const innerHeightPx = normalizePositive(input.innerHeight, 0)
  const rawVisualHeight =
    input.visualViewportHeight !== undefined
      ? normalizePositive(input.visualViewportHeight, innerHeightPx)
      : innerHeightPx
  const effectiveViewportHeightPx =
    innerHeightPx > 0 ? Math.min(innerHeightPx, rawVisualHeight) : rawVisualHeight
  const offsetTop = normalizePositive(input.visualViewportOffsetTop, 0)
  const threshold = normalizePositive(input.keyboardThresholdPx, 110)

  const keyboardInsetPx = Math.max(0, innerHeightPx - effectiveViewportHeightPx - offsetTop)
  const isKeyboardOpen = keyboardInsetPx >= threshold

  return {
    innerHeightPx,
    effectiveViewportHeightPx,
    keyboardInsetPx,
    isKeyboardOpen,
  }
}

export function buildMobileViewportCssVars(
  metrics: MobileViewportMetrics
): Record<'--cf-vvh' | '--cf-kb-inset' | '--cf-kb-open', string> {
  return {
    '--cf-vvh': `${Math.max(0, metrics.effectiveViewportHeightPx)}px`,
    '--cf-kb-inset': `${Math.max(0, metrics.keyboardInsetPx)}px`,
    '--cf-kb-open': metrics.isKeyboardOpen ? '1' : '0',
  }
}
