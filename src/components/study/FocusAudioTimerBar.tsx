import { useEffect, useState } from 'react'
import { Moon, Sparkles, Timer, X } from 'lucide-react'
import {
  clampAudioVolume,
  FOCUS_AUDIO_PRESETS,
  formatCountdownSeconds,
  recommendPresetByHour,
} from '../../features/study/focusAudioPresets'

const QUICK_MINUTES = [15, 30, 45, 60, 90]

interface FocusAudioTimerBarProps {
  onApplyVolume: (volume: number) => void
  onTimerEnd: () => void
}

export default function FocusAudioTimerBar({
  onApplyVolume,
  onTimerEnd,
}: FocusAudioTimerBarProps) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const recommended = recommendPresetByHour(new Date().getHours())

  useEffect(() => {
    if (secondsLeft === null) return
    if (secondsLeft <= 0) {
      setSecondsLeft(null)
      onTimerEnd()
      return
    }
    const timer = window.setInterval(() => {
      setSecondsLeft(prev => (prev === null ? null : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [secondsLeft, onTimerEnd])

  const startTimer = (minutes: number) => {
    setSecondsLeft(Math.max(1, minutes) * 60)
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 space-y-3 mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            考研声学预设与定时自动停止
          </h3>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
            <Sparkles className="w-3 h-3" />
            此刻推荐：{recommended.name}
          </span>
        </div>
        {secondsLeft !== null ? (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 text-xs font-mono font-bold tabular-nums">
            <Timer className="w-3.5 h-3.5" />
            <span>{formatCountdownSeconds(secondsLeft)} 后停止</span>
            <button
              type="button"
              onClick={() => setSecondsLeft(null)}
              aria-label="取消定时关闭"
              className="hover:text-rose-500 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1">
            {QUICK_MINUTES.map(m => (
              <button
                key={m}
                type="button"
                onClick={() => startTimer(m)}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 text-slate-600 dark:text-slate-300 text-[11px] font-mono font-semibold cursor-pointer"
              >
                {m}m
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {FOCUS_AUDIO_PRESETS.map(preset => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setActivePresetId(preset.id)
              onApplyVolume(clampAudioVolume(preset.recommendedVolume))
              startTimer(preset.recommendedMinutes)
            }}
            className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer space-y-1 ${
              activePresetId === preset.id
                ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/15'
                : 'border-slate-200/80 dark:border-white/10 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
              <span>{preset.name}</span>
              <span className="text-[10px] font-mono text-indigo-500">{preset.recommendedMinutes}m</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{preset.scene}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
