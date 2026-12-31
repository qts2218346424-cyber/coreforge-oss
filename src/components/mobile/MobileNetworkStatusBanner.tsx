import { useEffect, useState } from 'react'
import { WifiOff, X } from 'lucide-react'
import {
  evaluateMobileNetwork,
  type MobileNetworkStatus,
} from '../../features/mobile/mobileNetworkBanner'

function readNetworkStatus(): MobileNetworkStatus {
  if (typeof navigator === 'undefined') {
    return evaluateMobileNetwork({ isOnline: true })
  }
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; rtt?: number } }).connection
  return evaluateMobileNetwork({
    isOnline: navigator.onLine !== false,
    effectiveType: conn?.effectiveType,
    rttMs: conn?.rtt,
  })
}

/**
 * 移动端弱网/离线友好横幅（自动感知 online / offline 切换，支持手动收起）
 */
export default function MobileNetworkStatusBanner() {
  const [status, setStatus] = useState<MobileNetworkStatus>(() => readNetworkStatus())
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const sync = () => {
      const next = readNetworkStatus()
      setStatus(next)
      if (next.quality === 'offline') setDismissed(false)
    }
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
    }
  }, [])

  if (!status.showBanner || dismissed) return null

  const isOffline = status.quality === 'offline'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-x-3 top-[max(0.5rem,env(safe-area-inset-top,0px))] z-[125] flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 shadow-lg backdrop-blur-xl md:hidden ${
        isOffline
          ? 'border-rose-300/80 bg-rose-50/95 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/95 dark:text-rose-100'
          : 'border-amber-300/80 bg-amber-50/95 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/95 dark:text-amber-100'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <WifiOff className="h-4 w-4 shrink-0" />
        <div className="min-w-0">
          <div className="truncate text-xs font-bold">{status.title}</div>
          <div className="truncate text-[10px] opacity-85">{status.detail}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="关闭网络提示"
        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
