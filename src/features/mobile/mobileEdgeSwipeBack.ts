export const DEFAULT_EDGE_ZONE_PX = 28
export const DEFAULT_TRIGGER_DX_PX = 72
export const EDGE_SWIPE_EXCLUDED_PATHS: readonly string[] = ['/', '/dashboard', '/login']

export interface EdgeSwipeSample {
  startX: number
  startY: number
  currentX: number
  currentY: number
  edgeZonePx?: number
  triggerDxPx?: number
}

export interface EdgeSwipeEvaluation {
  eligible: boolean
  progress: number
  shouldTrigger: boolean
}

export function isEdgeSwipeRouteAllowed(pathname: string): boolean {
  const clean = String(pathname ?? '').trim() || '/'
  return !EDGE_SWIPE_EXCLUDED_PATHS.includes(clean)
}

export function evaluateEdgeSwipeBack(sample: EdgeSwipeSample): EdgeSwipeEvaluation {
  const edgeZone = Math.max(8, sample.edgeZonePx ?? DEFAULT_EDGE_ZONE_PX)
  const triggerDx = Math.max(24, sample.triggerDxPx ?? DEFAULT_TRIGGER_DX_PX)

  if (
    !Number.isFinite(sample.startX) ||
    !Number.isFinite(sample.startY) ||
    !Number.isFinite(sample.currentX) ||
    !Number.isFinite(sample.currentY)
  ) {
    return { eligible: false, progress: 0, shouldTrigger: false }
  }

  if (sample.startX < 0 || sample.startX > edgeZone) {
    return { eligible: false, progress: 0, shouldTrigger: false }
  }

  const dx = sample.currentX - sample.startX
  const absDy = Math.abs(sample.currentY - sample.startY)

  if (dx <= 0 || dx < absDy * 1.8) {
    return { eligible: false, progress: 0, shouldTrigger: false }
  }

  const progress = Math.min(1, Math.max(0, Math.round((dx / triggerDx) * 100) / 100))
  return {
    eligible: true,
    progress,
    shouldTrigger: dx >= triggerDx,
  }
}
