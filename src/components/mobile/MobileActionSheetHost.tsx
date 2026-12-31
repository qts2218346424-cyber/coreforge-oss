import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  MOBILE_ACTION_SHEET_EVENT,
  getActionOptionToneClasses,
  type NormalizedActionSheetPayload,
} from '../../features/mobile/mobileActionSheet'

export default function MobileActionSheetHost() {
  const [sheet, setSheet] = useState<NormalizedActionSheetPayload | null>(null)

  useEffect(() => {
    const onOpen = (evt: Event) => {
      const custom = evt as CustomEvent<NormalizedActionSheetPayload>
      if (custom.detail?.options?.length) {
        setSheet(custom.detail)
      }
    }
    const onKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') setSheet(null)
    }

    window.addEventListener(MOBILE_ACTION_SHEET_EVENT, onOpen)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener(MOBILE_ACTION_SHEET_EVENT, onOpen)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  if (!sheet || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="md:hidden fixed inset-0 z-[130] flex flex-col justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={sheet.title || '操作菜单'}
      onClick={() => setSheet(null)}
    >
      <div
        className="mx-3 mb-[calc(0.75rem+env(safe-area-inset-bottom))] space-y-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-2xl divide-y divide-slate-100 dark:divide-white/10">
          {(sheet.title || sheet.message) && (
            <div className="px-4 py-3 text-center space-y-1">
              {sheet.title && (
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {sheet.title}
                </div>
              )}
              {sheet.message && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {sheet.message}
                </p>
              )}
            </div>
          )}

          {sheet.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={opt.disabled}
              onClick={() => {
                setSheet(null)
                opt.onSelect?.()
              }}
              className={`w-full min-h-[48px] px-4 py-2.5 text-center transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${getActionOptionToneClasses(opt.tone)}`}
            >
              <div className="text-sm font-medium">{opt.label}</div>
              {opt.description && (
                <div className="text-[11px] opacity-70 mt-0.5">{opt.description}</div>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSheet(null)}
          className="w-full min-h-[48px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-lg cursor-pointer active:scale-[0.99] transition-transform"
        >
          {sheet.cancelLabel}
        </button>
      </div>
    </div>,
    document.body,
  )
}
