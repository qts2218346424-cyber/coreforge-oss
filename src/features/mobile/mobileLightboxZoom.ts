export const MIN_ZOOM_SCALE = 0.6
export const MAX_ZOOM_SCALE = 2.0
export const ZOOM_STEP = 0.2

export interface ZoomHudState {
  percentLabel: string
  canZoomIn: boolean
  canZoomOut: boolean
  isDefault: boolean
}

export function clampZoomScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1
  const clamped = Math.min(MAX_ZOOM_SCALE, Math.max(MIN_ZOOM_SCALE, scale))
  return Math.round(clamped * 100) / 100
}

export function stepZoomScale(current: number, direction: 'in' | 'out'): number {
  const base = clampZoomScale(current)
  const next = direction === 'in' ? base + ZOOM_STEP : base - ZOOM_STEP
  return clampZoomScale(next)
}

export function cycleDoubleTapZoom(current: number): number {
  const safe = clampZoomScale(current)
  if (safe < 1.4) return 1.5
  if (safe < 1.9) return 2.0
  return 1.0
}

export function getZoomHudState(scale: number): ZoomHudState {
  const safe = clampZoomScale(scale)
  return {
    percentLabel: `${Math.round(safe * 100)}%`,
    canZoomIn: safe < MAX_ZOOM_SCALE - 0.001,
    canZoomOut: safe > MIN_ZOOM_SCALE + 0.001,
    isDefault: Math.abs(safe - 1) < 0.01,
  }
}
