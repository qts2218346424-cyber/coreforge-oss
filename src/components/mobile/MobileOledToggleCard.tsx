import { useEffect, useState } from 'react'
import { MoonStar } from 'lucide-react'
import {
  applyMobileOledDataset,
  describeMobileOledTheme,
  loadMobileOledEnabled,
  saveMobileOledEnabled,
} from '../../features/mobile/mobileOledTheme'

export default function MobileOledToggleCard() {
  const [enabled, setEnabled] = useState<boolean>(() => loadMobileOledEnabled())

  useEffect(() => {
    applyMobileOledDataset(enabled)
  }, [enabled])

  const info = describeMobileOledTheme(enabled)

  const handleToggle = () => {
    setEnabled((prev) => {
      const next = !prev
      saveMobileOledEnabled(next)
      applyMobileOledDataset(next)
      return next
    })
  }

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-xs flex items-center justify-between gap-3"
      aria-label="移动端 OLED 纯黑夜间护眼设置"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            enabled
              ? 'bg-slate-950 text-indigo-300'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          <MoonStar className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            {info.label}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
            {info.description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="切换 OLED 纯黑夜间模式"
        onClick={handleToggle}
        className="min-h-[44px] px-1 inline-flex items-center shrink-0 cursor-pointer"
      >
        <span
          className={`relative inline-flex h-6 w-11 rounded-full transition-colors duration-200 ${
            enabled ? 'bg-indigo-600' : 'bg-slate-300'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
              enabled ? 'translate-x-5.5' : 'translate-x-0.5'
            }`}
          />
        </span>
      </button>
    </div>
  )
}
