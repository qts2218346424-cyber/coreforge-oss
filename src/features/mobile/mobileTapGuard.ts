export type TapGuardState = Record<string, number>

export interface TapGuardResult {
  allowed: boolean
  remainingMs: number
  nextState: TapGuardState
}

export function evaluateTapGuard(
  state: TapGuardState,
  key: string,
  nowMs: number,
  cooldownMs: number = 600,
): TapGuardResult {
  const safeCooldown = Math.max(0, Number.isFinite(cooldownMs) ? cooldownMs : 600)
  const safeNow = Number.isFinite(nowMs) ? nowMs : 0
  const last = state[key]

  if (safeCooldown === 0 || typeof last !== 'number' || !Number.isFinite(last)) {
    return {
      allowed: true,
      remainingMs: 0,
      nextState: { ...state, [key]: safeNow },
    }
  }

  const elapsed = Math.max(0, safeNow - last)
  if (elapsed >= safeCooldown) {
    return {
      allowed: true,
      remainingMs: 0,
      nextState: { ...state, [key]: safeNow },
    }
  }

  return {
    allowed: false,
    remainingMs: Math.ceil(safeCooldown - elapsed),
    nextState: state,
  }
}

export function pruneExpiredTapGuards(
  state: TapGuardState,
  nowMs: number,
  maxAgeMs: number = 60000,
): TapGuardState {
  const next: TapGuardState = {}
  const limit = Math.max(0, maxAgeMs)
  for (const [k, ts] of Object.entries(state)) {
    if (Number.isFinite(ts) && nowMs - ts <= limit) {
      next[k] = ts
    }
  }
  return next
}
