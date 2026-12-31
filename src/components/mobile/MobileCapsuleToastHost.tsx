import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import {
  enqueueMobileToast,
  pruneExpiredToasts,
  triggerSafeHaptic,
  type HapticPattern,
  type MobileToastItem,
  type MobileToastTone,
} from '../../features/mobile/mobileToastQueue'

export const MOBILE_TOAST_EVENT = 'coreforge:mobile-toast'

export function emitMobileToast(
  message: string,
  tone: MobileToastTone = 'info',
  haptic?: HapticPattern,
  durationMs = 2400
): void {
  if (typeof window === 'undefined') return
  const resolvedHaptic: HapticPattern =
    haptic ??
    (tone === 'success' ? 'success' : tone === 'error' ? 'error' : tone === 'warning' ? 'warning' : 'light')
  triggerSafeHaptic(resolvedHaptic, true)
  window.dispatchEvent(
    new CustomEvent(MOBILE_TOAST_EVENT, {
      detail: { message, tone, durationMs },
    })
  )
}

const TONE_CLASS: Record<MobileToastTone, string> = {
  info: 'border-slate-200/90 bg-white/95 text-slate-800 dark:border-white/15 dark:bg-[#191c25]/95 dark:text-zinc-100',
  success: 'border-emerald-200 bg-emerald-50/95 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/90 dark:text-emerald-200',
  warning: 'border-amber-200 bg-amber-50/95 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/90 dark:text-amber-200',
  error: 'border-rose-200 bg-rose-50/95 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/90 dark:text-rose-200',
}

export default function MobileCapsuleToastHost() {
  const [items, setItems] = useState<MobileToastItem[]>([])

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string; tone?: MobileToastTone; durationMs?: number }>).detail
      if (!detail?.message) return
      const nextItem: MobileToastItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        message: detail.message,
        tone: detail.tone || 'info',
        durationMs: detail.durationMs || 2400,
        createdAt: Date.now(),
      }
      setItems((prev) => enqueueMobileToast(prev, nextItem, 2))
    }

    window.addEventListener(MOBILE_TOAST_EVENT, onToast)
    const timer = window.setInterval(() => {
      setItems((prev) => {
        if (prev.length === 0) return prev
        const alive = pruneExpiredToasts(prev, Date.now())
        return alive.length === prev.length ? prev : alive
      })
    }, 300)

    return () => {
      window.removeEventListener(MOBILE_TOAST_EVENT, onToast)
      window.clearInterval(timer)
    }
  }, [])

  if (items.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-[max(0.75rem,env(safe-area-inset-top,0px))] z-[130] flex w-[min(92vw,360px)] -translate-x-1/2 flex-col items-center gap-2 md:hidden"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
          className={`pointer-events-auto inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-xl transition-all active:scale-95 ${TONE_CLASS[item.tone]}`}
        >
          {item.tone === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : item.tone === 'error' || item.tone === 'warning' ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Info className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{item.message}</span>
          <X className="h-3 w-3 shrink-0 opacity-60" />
        </button>
      ))}
    </div>
  )
}
