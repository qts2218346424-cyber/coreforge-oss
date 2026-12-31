export const MOBILE_MOTION_PREF_KEY = 'cf_mobile_motion_pref_v1'

export type MobileMotionPref = 'system' | 'reduced' | 'full'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function resolveReducedMotion(
  pref: MobileMotionPref,
  systemPrefersReduced: boolean,
): boolean {
  if (pref === 'reduced') return true
  if (pref === 'full') return false
  return Boolean(systemPrefersReduced)
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadMobileMotionPref(storage?: StorageLike | null): MobileMotionPref {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return 'system'
  try {
    const raw = target.getItem(MOBILE_MOTION_PREF_KEY)
    if (raw === 'system' || raw === 'reduced' || raw === 'full') return raw
    return 'system'
  } catch {
    return 'system'
  }
}

export function saveMobileMotionPref(
  pref: MobileMotionPref,
  storage?: StorageLike | null,
): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    target.setItem(MOBILE_MOTION_PREF_KEY, pref)
    return true
  } catch {
    return false
  }
}

export function applyMobileMotionDataset(
  reduced: boolean,
  root?: { dataset: Record<string, string | undefined> } | null,
): void {
  const target =
    root === undefined
      ? typeof document !== 'undefined'
        ? document.documentElement
        : null
      : root
  if (!target?.dataset) return
  if (reduced) target.dataset.mobileReducedMotion = 'true'
  else delete target.dataset.mobileReducedMotion
}

export function describeMobileMotionPref(
  pref: MobileMotionPref,
  effectiveReduced: boolean,
): string {
  if (pref === 'reduced') return '已强制减弱转场与脉冲动效，更省电稳定'
  if (pref === 'full') return '已开启完整弹簧与微交互动效体验'
  return effectiveReduced
    ? '当前跟随系统：已启用减弱动效'
    : '当前跟随系统：流畅完整动效'
}
