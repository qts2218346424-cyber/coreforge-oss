import { Pause, Play, RotateCcw } from 'lucide-react'
import {
  computeFocusRingMetrics,
  formatFocusClock,
  resolveFocusModeTheme,
} from '../../features/mobile/mobileFocusHud'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileFocusQuickBarProps {
  mode: string
  timeLeft: number
  totalDuration: number
  isRunning: boolean
  onToggle: () => void
  onReset: () => void
}

/**
 * 移动端竖屏单手拇指专注状态与快速控制卡片
 */
export default function MobileFocusQuickBar({
  mode,
  timeLeft,
  totalDuration,
  isRunning,
  onToggle,
  onReset,
}: MobileFocusQuickBarProps) {
  const clock = formatFocusClock(timeLeft)
  const ring = computeFocusRingMetrics({ timeLeft, totalDuration, radius: 18 })
  const theme = resolveFocusModeTheme(mode)

  return (
    <section
      aria-label="移动端专注快捷控制"
      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-sm dark:border-white/10 dark:bg-[#161922] md:hidden"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative h-11 w-11 shrink-0">
          <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              strokeWidth="4"
              className="stroke-slate-200 dark:stroke-white/10"
            />
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={ring.circumference}
              strokeDashoffset={ring.strokeDashoffset}
              className={`transition-all duration-300 ${theme.accentClass}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700 tabular-nums dark:text-zinc-200">
            {ring.progressPct}%
          </span>
        </div>
        <div className="min-w-0">
          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${theme.badgeClass}`}>
            {theme.label}
          </span>
          <div className="mt-0.5 font-mono text-lg font-extrabold leading-none text-slate-900 tabular-nums dark:text-zinc-100">
            {clock.display}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            onReset()
          }}
          aria-label="重置计时"
          className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 active:scale-95 dark:border-white/12 dark:bg-white/5 dark:text-zinc-300"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('medium', true)
            onToggle()
          }}
          aria-label={isRunning ? '暂停专注' : '开始专注'}
          className="inline-flex h-11 min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white shadow-xs active:scale-95 dark:bg-indigo-600"
        >
          {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{isRunning ? '暂停' : '开始'}</span>
        </button>
      </div>
    </section>
  )
}
