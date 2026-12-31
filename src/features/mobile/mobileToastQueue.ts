/**
 * 移动端触觉反馈与灵动胶囊通知队列引擎（纯函数）
 */

export type HapticPattern = 'light' | 'medium' | 'success' | 'warning' | 'error'
export type MobileToastTone = 'info' | 'success' | 'warning' | 'error'

export interface MobileToastItem {
  id: string
  message: string
  tone: MobileToastTone
  durationMs: number
  createdAt: number
}

const HAPTIC_PATTERN_MAP: Record<HapticPattern, number | number[]> = {
  light: 12,
  medium: 24,
  success: [14, 36, 18],
  warning: [24, 40, 24],
  error: [36, 40, 36, 40, 20],
}

export function resolveHapticPatternMs(pattern: HapticPattern): number | number[] {
  const mapped = HAPTIC_PATTERN_MAP[pattern]
  return Array.isArray(mapped) ? [...mapped] : mapped
}

export function enqueueMobileToast(
  queue: ReadonlyArray<MobileToastItem>,
  item: MobileToastItem,
  maxVisible = 2
): MobileToastItem[] {
  const cap = Math.max(1, Math.min(5, Math.floor(maxVisible) || 2))
  const text = String(item.message || '').trim()
  if (!text) return [...queue]

  // 1.5s 内同文案去重刷新，避免连点造成胶囊堆叠
  const deduped = queue.filter(
    (existing) => !(existing.message === text && Math.abs(item.createdAt - existing.createdAt) <= 1500)
  )
  const next = [...deduped, { ...item, message: text }]
  return next.length > cap ? next.slice(next.length - cap) : next
}

export function pruneExpiredToasts(
  queue: ReadonlyArray<MobileToastItem>,
  now: number
): MobileToastItem[] {
  const safeNow = Number.isFinite(now) ? now : Date.now()
  return queue.filter((item) => safeNow < item.createdAt + Math.max(500, item.durationMs))
}

export function triggerSafeHaptic(pattern: HapticPattern, enabled = true): boolean {
  if (!enabled) return false
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return false
    }
    return Boolean(navigator.vibrate(resolveHapticPatternMs(pattern)))
  } catch {
    return false
  }
}
