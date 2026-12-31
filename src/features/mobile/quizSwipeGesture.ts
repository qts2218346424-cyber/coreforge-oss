/**
 * 移动端刷题左右滑动切题手势判定引擎（纯函数）
 */

export type QuizSwipeDirection = 'none' | 'prev' | 'next'

export interface QuizSwipeInput {
  deltaX: number
  deltaY: number
  elapsedMs: number
  thresholdPx?: number
  maxVerticalRatio?: number
  velocityThresholdPxPerMs?: number
  minVelocityDistancePx?: number
  canPrev?: boolean
  canNext?: boolean
}

export interface QuizSwipeEvaluation {
  direction: QuizSwipeDirection
  visualOffsetPx: number
  armed: boolean
}

export function evaluateQuizSwipe(input: QuizSwipeInput): QuizSwipeEvaluation {
  const dx = Number.isFinite(input.deltaX) ? input.deltaX : 0
  const dy = Number.isFinite(input.deltaY) ? input.deltaY : 0
  const elapsed = Number.isFinite(input.elapsedMs) && input.elapsedMs > 0 ? input.elapsedMs : 100
  const threshold = Number.isFinite(input.thresholdPx) && input.thresholdPx! > 0 ? input.thresholdPx! : 68
  const maxVertRatio =
    Number.isFinite(input.maxVerticalRatio) && input.maxVerticalRatio! > 0 ? input.maxVerticalRatio! : 0.65
  const velThreshold =
    Number.isFinite(input.velocityThresholdPxPerMs) && input.velocityThresholdPxPerMs! > 0
      ? input.velocityThresholdPxPerMs!
      : 0.45
  const minVelDist =
    Number.isFinite(input.minVelocityDistancePx) && input.minVelocityDistancePx! >= 0
      ? input.minVelocityDistancePx!
      : 36
  const canPrev = input.canPrev ?? true
  const canNext = input.canNext ?? true

  const absX = Math.abs(dx)
  const absY = Math.abs(dy)

  if (absX < 8 || absY > absX * maxVertRatio) {
    return { direction: 'none', visualOffsetPx: 0, armed: false }
  }

  const candidate: QuizSwipeDirection = dx < 0 ? 'next' : 'prev'
  const allowed = candidate === 'next' ? canNext : canPrev

  if (!allowed) {
    // 边界题目施加 0.25 阻尼且不触发切题
    return {
      direction: 'none',
      visualOffsetPx: Math.round(Math.max(-36, Math.min(36, dx * 0.25)) * 10) / 10,
      armed: false,
    }
  }

  const velocity = absX / elapsed
  const armed = absX >= threshold || (velocity >= velThreshold && absX >= minVelDist)
  const clampedOffset = Math.round(Math.max(-96, Math.min(96, dx * 0.55)) * 10) / 10

  return {
    direction: armed ? candidate : 'none',
    visualOffsetPx: clampedOffset,
    armed,
  }
}
