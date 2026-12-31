export const MOBILE_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function computeNextFocusIndex(
  currentIndex: number,
  total: number,
  shiftKey: boolean,
): number {
  if (!Number.isFinite(total) || total <= 0) return -1
  const count = Math.floor(total)
  if (currentIndex < 0 || currentIndex >= count) {
    return shiftKey ? count - 1 : 0
  }
  if (shiftKey) {
    return currentIndex === 0 ? count - 1 : currentIndex - 1
  }
  return currentIndex === count - 1 ? 0 : currentIndex + 1
}

export function shouldWrapFocus(
  currentIndex: number,
  total: number,
  shiftKey: boolean,
): boolean {
  if (!Number.isFinite(total) || total <= 0) return false
  const count = Math.floor(total)
  if (shiftKey && currentIndex === 0) return true
  if (!shiftKey && currentIndex === count - 1) return true
  return false
}
