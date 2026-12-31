export const MOBILE_ACTION_SHEET_EVENT = 'coreforge:mobile-action-sheet'

export type MobileActionTone = 'default' | 'primary' | 'danger'

export interface MobileActionOption {
  id: string
  label: string
  description?: string
  tone?: MobileActionTone
  disabled?: boolean
  onSelect?: () => void
}

export interface MobileActionSheetPayload {
  title?: string
  message?: string
  cancelLabel?: string
  options: MobileActionOption[]
}

export interface NormalizedActionOption {
  id: string
  label: string
  description?: string
  tone: MobileActionTone
  disabled: boolean
  onSelect?: () => void
}

export interface NormalizedActionSheetPayload {
  title?: string
  message?: string
  cancelLabel: string
  options: NormalizedActionOption[]
}

export function normalizeActionSheetPayload(
  payload: MobileActionSheetPayload,
): NormalizedActionSheetPayload {
  const options: NormalizedActionOption[] = payload.options
    .filter((opt) => typeof opt.label === 'string' && opt.label.trim().length > 0)
    .map((opt) => ({
      id: opt.id,
      label: opt.label.trim(),
      description: opt.description?.trim() || undefined,
      tone: opt.tone ?? 'default',
      disabled: Boolean(opt.disabled),
      onSelect: opt.onSelect,
    }))

  return {
    title: payload.title?.trim() || undefined,
    message: payload.message?.trim() || undefined,
    cancelLabel: payload.cancelLabel?.trim() || '取消',
    options,
  }
}

export function getActionOptionToneClasses(tone: MobileActionTone): string {
  if (tone === 'danger') {
    return 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
  }
  if (tone === 'primary') {
    return 'text-indigo-600 dark:text-indigo-400 font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-950/30'
  }
  return 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'
}

export function openMobileActionSheet(payload: MobileActionSheetPayload): boolean {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') {
    return false
  }
  const normalized = normalizeActionSheetPayload(payload)
  if (normalized.options.length === 0) return false
  window.dispatchEvent(
    new CustomEvent(MOBILE_ACTION_SHEET_EVENT, { detail: normalized }),
  )
  return true
}
