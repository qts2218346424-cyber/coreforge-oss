export const MOBILE_DATA_SAVER_KEY = 'cf_mobile_data_saver_v1'

export type DataSaverPreference = 'auto' | 'on' | 'off'

export interface NetworkHints {
  saveData?: boolean
  effectiveType?: string
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function resolveEffectiveDataSaver(
  pref: DataSaverPreference,
  hints?: NetworkHints,
): boolean {
  if (pref === 'on') return true
  if (pref === 'off') return false
  if (hints?.saveData) return true
  const eff = String(hints?.effectiveType ?? '').toLowerCase()
  return eff === 'slow-2g' || eff === '2g'
}

export function shouldDeferHeavyMedia(
  active: boolean,
  sizeKb: number,
  thresholdKb: number = 512,
): boolean {
  if (!active) return false
  if (!Number.isFinite(sizeKb) || sizeKb <= 0) return false
  return sizeKb >= Math.max(0, thresholdKb)
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadMobileDataSaverPref(
  storage?: StorageLike | null,
): DataSaverPreference {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return 'auto'
  try {
    const raw = target.getItem(MOBILE_DATA_SAVER_KEY)
    if (raw === 'on' || raw === 'off' || raw === 'auto') return raw
    return 'auto'
  } catch {
    return 'auto'
  }
}

export function saveMobileDataSaverPref(
  pref: DataSaverPreference,
  storage?: StorageLike | null,
): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    target.setItem(MOBILE_DATA_SAVER_KEY, pref)
    return true
  } catch {
    return false
  }
}

export function applyMobileDataSaverDataset(
  active: boolean,
  root?: { dataset: Record<string, string | undefined> } | null,
): void {
  const target =
    root === undefined
      ? typeof document !== 'undefined'
        ? document.documentElement
        : null
      : root
  if (!target?.dataset) return
  if (active) target.dataset.mobileDataSaver = 'true'
  else delete target.dataset.mobileDataSaver
}
