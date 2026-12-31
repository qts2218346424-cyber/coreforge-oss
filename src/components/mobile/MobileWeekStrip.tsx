import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  buildMobileWeekDays,
  formatMobileWeekRange,
} from '../../features/mobile/mobileWeekStrip'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileWeekStripProps {
  selectedDate?: string
  onSelectDate?: (isoDate: string) => void
}

/**
 * 移动端原生 7 日水平周历条（支持翻周与一键回到今天）
 */
export default function MobileWeekStrip({ selectedDate, onSelectDate }: MobileWeekStripProps) {
  const [weekOffset, setWeekOffset] = useState(0)
  const [innerSelected, setInnerSelected] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })

  const days = useMemo(() => buildMobileWeekDays(new Date(), weekOffset), [weekOffset])
  const activeIso = selectedDate ?? innerSelected

  return (
    <section
      aria-label="移动端周历选择器"
      className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-white/10 dark:bg-[#161922] md:hidden"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">
          {formatMobileWeekRange(days)}
        </span>
        <div className="flex items-center gap-1">
          {weekOffset !== 0 && (
            <button
              type="button"
              onClick={() => {
                triggerSafeHaptic('light', true)
                setWeekOffset(0)
              }}
              className="min-h-[32px] cursor-pointer rounded-lg bg-indigo-50 px-2 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              今天
            </button>
          )}
          <button
            type="button"
            aria-label="上一周"
            onClick={() => {
              triggerSafeHaptic('light', true)
              setWeekOffset((w) => w - 1)
            }}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-600 active:scale-95 dark:bg-white/10 dark:text-zinc-300"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="下一周"
            onClick={() => {
              triggerSafeHaptic('light', true)
              setWeekOffset((w) => w + 1)
            }}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-600 active:scale-95 dark:bg-white/10 dark:text-zinc-300"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const active = day.isoDate === activeIso
          return (
            <button
              key={day.isoDate}
              type="button"
              aria-pressed={active}
              onClick={() => {
                triggerSafeHaptic('light', true)
                if (onSelectDate) onSelectDate(day.isoDate)
                else setInnerSelected(day.isoDate)
              }}
              className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-xs transition-all active:scale-95 ${
                active
                  ? 'bg-slate-900 font-bold text-white shadow-xs dark:bg-indigo-600'
                  : day.isWeekend
                    ? 'bg-slate-50/70 text-slate-500 dark:bg-white/[0.02] dark:text-zinc-400'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-white/10'
              }`}
            >
              <span className="text-[10px] opacity-80">{day.weekdayLabel}</span>
              <span className="tabular-nums">{day.dayNum}</span>
              {day.isToday && (
                <span
                  className={`h-1 w-1 rounded-full ${active ? 'bg-amber-300' : 'bg-indigo-600 dark:bg-indigo-400'}`}
                />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
