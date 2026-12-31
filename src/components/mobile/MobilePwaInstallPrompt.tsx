import { useEffect, useMemo, useState } from 'react'
import { Download, Smartphone, X } from 'lucide-react'
import {
  buildPwaInstallInstruction,
  detectPwaInstallPlatform,
  PWA_DISMISS_STORAGE_KEY,
  shouldShowPwaInstallPrompt,
} from '../../features/mobile/mobilePwaInstall'

interface DeferredInstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

/**
 * 移动端添加到主屏幕引导卡片（Android 支持一键安装，iOS Safari 提供两步指引）
 */
export default function MobilePwaInstallPrompt() {
  const [dismissed, setDismissed] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<DeferredInstallPromptEvent | null>(null)

  const platform = useMemo(() => {
    if (typeof navigator === 'undefined' || typeof window === 'undefined') return 'other' as const
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    return detectPwaInstallPlatform({ userAgent: navigator.userAgent, isStandalone })
  }, [])

  const canShow = useMemo(() => {
    if (dismissed) return false
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(PWA_DISMISS_STORAGE_KEY) : null
      const dismissedAt = raw ? Number(raw) : null
      return shouldShowPwaInstallPrompt({ platform, dismissedAtMs: dismissedAt })
    } catch {
      return shouldShowPwaInstallPrompt({ platform })
    }
  }, [dismissed, platform])

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as DeferredInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!canShow) return null

  const instruction = buildPwaInstallInstruction(platform)

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(PWA_DISMISS_STORAGE_KEY, String(Date.now()))
    } catch {
      // 忽略存储限制
    }
    setDismissed(true)
  }

  return (
    <section
      aria-label="添加到主屏幕引导"
      className="space-y-2 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/80 p-3.5 shadow-xs dark:border-indigo-500/30 dark:from-indigo-950/40 dark:via-[#161922] dark:to-sky-950/30 md:hidden"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Smartphone className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-900 dark:text-zinc-100">
              {instruction.title}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
              {instruction.steps.join(' · ')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="7天内不再提示"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {deferredPrompt && (
        <button
          type="button"
          onClick={async () => {
            await deferredPrompt.prompt()
            setDeferredPrompt(null)
          }}
          className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white active:scale-95 dark:bg-indigo-600"
        >
          <Download className="h-3.5 w-3.5" />
          立即安装到主屏幕
        </button>
      )}
    </section>
  )
}
