export const MOBILE_OLED_STORAGE_KEY = 'cf_mobile_oled_pure_black_v1'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface OledThemeInfo {
  enabled: boolean
  label: string
  description: string
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadMobileOledEnabled(storage?: StorageLike | null): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    return target.getItem(MOBILE_OLED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function saveMobileOledEnabled(
  enabled: boolean,
  storage?: StorageLike | null,
): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    target.setItem(MOBILE_OLED_STORAGE_KEY, enabled ? '1' : '0')
    return true
  } catch {
    return false
  }
}

export function applyMobileOledDataset(
  enabled: boolean,
  root?: { dataset: Record<string, string | undefined> } | null,
): void {
  const target =
    root === undefined
      ? typeof document !== 'undefined'
        ? document.documentElement
        : null
      : root
  if (!target?.dataset) return
  if (enabled) {
    target.dataset.mobileOled = 'true'
  } else {
    delete target.dataset.mobileOled
  }
}

export function describeMobileOledTheme(enabled: boolean): OledThemeInfo {
  if (enabled) {
    return {
      enabled: true,
      label: 'OLED 纯黑已开启',
      description: '暗色页面采用极深黑底，降低夜间刺眼与屏幕功耗',
    }
  }
  return {
    enabled: false,
    label: 'OLED 纯黑省电',
    description: '适合关灯自习与 OLED 屏幕手机，点击开启纯黑底色',
  }
}
