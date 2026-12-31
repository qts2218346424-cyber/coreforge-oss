import { useEffect, useState } from 'react'
import { Wifi } from 'lucide-react'
import {
  applyMobileDataSaverDataset,
  loadMobileDataSaverPref,
  resolveEffectiveDataSaver,
  saveMobileDataSaverPref,
  type DataSaverPreference,
} from '../../features/mobile/mobileDataSaver'

const OPTIONS: readonly { value: DataSaverPreference; label: string }[] = [
  { value: 'auto', label: '自动' },
  { value: 'on', label: '开启' },
  { value: 'off', label: '关闭' },
]

export default function MobileDataSaverToggle() {
  const [pref, setPref] = useState<DataSaverPreference>(() => loadMobileDataSaverPref())
  const conn =
    typeof navigator !== 'undefined'
      ? (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } })
          .connection
      : undefined
  const active = resolveEffectiveDataSaver(pref, conn)

  useEffect(() => {
    applyMobileDataSaverDataset(active)
  }, [active])

  const handleSelect = (next: DataSaverPreference) => {
    setPref(next)
    saveMobileDataSaverPref(next)
  }

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-xs space-y-2.5"
      aria-label="移动端省流模式设置"
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <Wifi className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              移动省流模式
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                active
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {active ? '省流生效中' : '标准画质'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
            弱网或流量环境下延后加载高清媒体，降低等待与流量消耗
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
              className={`min-h-[36px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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
