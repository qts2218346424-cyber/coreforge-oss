import { useEffect, useState } from 'react'
import { Gauge } from 'lucide-react'
import {
  applyMobileMotionDataset,
  describeMobileMotionPref,
  loadMobileMotionPref,
  resolveReducedMotion,
  saveMobileMotionPref,
  type MobileMotionPref,
} from '../../features/mobile/mobileMotionPrefs'

const OPTIONS: readonly { value: MobileMotionPref; label: string }[] = [
  { value: 'system', label: '跟随系统' },
  { value: 'reduced', label: '减弱动效' },
  { value: 'full', label: '完整动效' },
]

export default function MobileMotionPrefsCard() {
  const [pref, setPref] = useState<MobileMotionPref>(() => loadMobileMotionPref())
  const systemReduced =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  const effectiveReduced = resolveReducedMotion(pref, systemReduced)

  useEffect(() => {
    applyMobileMotionDataset(effectiveReduced)
  }, [effectiveReduced])

  const handleSelect = (next: MobileMotionPref) => {
    setPref(next)
    saveMobileMotionPref(next)
  }

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-xs space-y-2.5"
      aria-label="移动端动效与流畅度偏好"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <Gauge className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
            动效与流畅度
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
            {describeMobileMotionPref(pref, effectiveReduced)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
        {OPTIONS.map((opt) => {
          const selected = pref === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              onClick={() => handleSelect(opt.value)}
              className={`min-h-[36px] rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                selected
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
