import { useCallback, useEffect, useRef, useState } from 'react'
import { Sun, SunDim } from 'lucide-react'
import {
  getWakeLockBannerMeta,
  isWakeLockSupported,
  reduceWakeLockPhase,
  shouldAutoReacquireWakeLock,
  type WakeLockPhase,
} from '../../features/mobile/mobileWakeLock'

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

interface WakeLockNavigatorLike {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>
  }
}

export default function MobileWakeLockPill() {
  const supported = isWakeLockSupported()
  const [phase, setPhase] = useState<WakeLockPhase>(supported ? 'idle' : 'unsupported')
  const wantedRef = useRef(false)
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null)

  const acquire = useCallback(async () => {
    const nav = typeof navigator !== 'undefined' ? (navigator as unknown as WakeLockNavigatorLike) : null
    if (!nav?.wakeLock?.request) {
      setPhase((p) => reduceWakeLockPhase(p, 'unsupported'))
      return
    }
    try {
      const sentinel = await nav.wakeLock.request('screen')
      sentinelRef.current = sentinel
      setPhase((p) => reduceWakeLockPhase(p, 'acquire_ok'))
    } catch {
      sentinelRef.current = null
      setPhase((p) => reduceWakeLockPhase(p, 'acquire_fail'))
    }
  }, [])

  const release = useCallback(async () => {
    const s = sentinelRef.current
    sentinelRef.current = null
    if (s) {
      try {
        await s.release()
      } catch {
        // ignore release error
      }
    }
    setPhase((p) => reduceWakeLockPhase(p, 'release'))
  }, [])

  useEffect(() => {
    const onVis = () => {
      if (shouldAutoReacquireWakeLock(wantedRef.current, document.visibilityState)) {
        void acquire()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      wantedRef.current = false
      const s = sentinelRef.current
      sentinelRef.current = null
      if (s) void s.release().catch(() => {})
    }
  }, [acquire])

  const meta = getWakeLockBannerMeta(phase)

  const handleToggle = () => {
    if (!meta.canToggle) return
    if (phase === 'active') {
      wantedRef.current = false
      void release()
    } else {
      wantedRef.current = true
      void acquire()
    }
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        disabled={!meta.canToggle}
        aria-pressed={phase === 'active'}
        onClick={handleToggle}
        title={meta.hint}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          phase === 'active'
            ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-xs'
            : phase === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-white border-slate-200/80 text-slate-700'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          {phase === 'active' ? (
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          ) : (
            <SunDim className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">{meta.label}</span>
        </span>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
            phase === 'active'
              ? 'bg-amber-500 text-white'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {phase === 'active' ? '已常亮' : meta.canToggle ? '点击开启' : '不可用'}
        </span>
      </button>
    </div>
  )
}
