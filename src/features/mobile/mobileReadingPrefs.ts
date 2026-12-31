/**
 * 移动端阅读字号与行距偏好引擎（纯函数）
 */

export type MobileFontScale = 'sm' | 'base' | 'lg' | 'xl'
export type MobileLineHeight = 'compact' | 'normal' | 'relaxed'

export interface MobileReadingPrefs {
  fontScale: MobileFontScale
  lineHeight: MobileLineHeight
}

export const MOBILE_READING_PREFS_KEY = 'coreforge_mobile_reading_prefs_v1'

export const FONT_SCALE_ORDER: MobileFontScale[] = ['sm', 'base', 'lg', 'xl']

const FONT_SCALE_RATIO: Record<MobileFontScale, number> = {
  sm: 0.94,
  base: 1,
  lg: 1.08,
  xl: 1.16,
}

const LINE_HEIGHT_RATIO: Record<MobileLineHeight, number> = {
  compact: 1.5,
  normal: 1.7,
  relaxed: 1.9,
}

export const DEFAULT_MOBILE_READING_PREFS: MobileReadingPrefs = {
  fontScale: 'base',
  lineHeight: 'normal',
}

export function normalizeMobileReadingPrefs(raw: unknown): MobileReadingPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_MOBILE_READING_PREFS }
  const obj = raw as Record<string, unknown>
  const fontScale = FONT_SCALE_ORDER.includes(obj.fontScale as MobileFontScale)
    ? (obj.fontScale as MobileFontScale)
    : 'base'
  const lineHeight =
    obj.lineHeight === 'compact' || obj.lineHeight === 'normal' || obj.lineHeight === 'relaxed'
      ? obj.lineHeight
      : 'normal'
  return { fontScale, lineHeight }
}

export function stepMobileFontScale(
  current: MobileFontScale,
  delta: -1 | 1
): MobileFontScale {
  const idx = Math.max(0, FONT_SCALE_ORDER.indexOf(current))
  const next = Math.max(0, Math.min(FONT_SCALE_ORDER.length - 1, idx + delta))
  return FONT_SCALE_ORDER[next]
}

export function buildMobileReadingCssVars(
  prefs: MobileReadingPrefs
): Record<'--cf-mobile-read-scale' | '--cf-mobile-read-lh', string> {
  return {
    '--cf-mobile-read-scale': String(FONT_SCALE_RATIO[prefs.fontScale] ?? 1),
    '--cf-mobile-read-lh': String(LINE_HEIGHT_RATIO[prefs.lineHeight] ?? 1.7),
  }
}

export function loadMobileReadingPrefs(): MobileReadingPrefs {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_MOBILE_READING_PREFS }
    }
    const raw = window.localStorage.getItem(MOBILE_READING_PREFS_KEY)
    if (!raw) return { ...DEFAULT_MOBILE_READING_PREFS }
    return normalizeMobileReadingPrefs(JSON.parse(raw))
  } catch {
    return { ...DEFAULT_MOBILE_READING_PREFS }
  }
}

export function saveMobileReadingPrefs(prefs: MobileReadingPrefs): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(MOBILE_READING_PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // 忽略存储配额限制
  }
}
