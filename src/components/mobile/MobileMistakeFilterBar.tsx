import { useMemo } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  buildMistakeReasonChips,
  formatMistakeFilterSummary,
  type MistakeItemLike,
} from '../../features/mobile/mobileMistakeFilters'

export interface MobileMistakeFilterBarProps {
  items: readonly MistakeItemLike[]
  options: readonly string[]
  activeReason: string
  onSelectReason: (reason: string) => void
}

export default function MobileMistakeFilterBar({
  items,
  options,
  activeReason,
  onSelectReason,
}: MobileMistakeFilterBarProps) {
  const chips = useMemo(() => buildMistakeReasonChips(items, options), [items, options])
  const visibleCount =
    activeReason === '全部'
      ? items.length
      : (chips.find((c) => c.reason === activeReason)?.count ?? 0)
  const summary = formatMistakeFilterSummary(activeReason, visibleCount, items.length)

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/90 dark:bg-[#12141a]/90 p-2.5 space-y-2 shadow-xs"
      aria-label="移动端错因快速筛选条"
    >
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {chips.map((chip) => {
          const isActive = chip.reason === activeReason
          return (
            <button
              key={chip.reason}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectReason(chip.reason)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-all cursor-pointer active:scale-95 ${
                isActive
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span>{chip.reason}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {chip.count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="truncate font-medium">{summary}</span>
        {activeReason !== '全部' && (
          <button
            type="button"
            onClick={() => onSelectReason('全部')}
            className="min-h-[28px] px-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 inline-flex items-center gap-1 font-semibold shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置</span>
          </button>
        )}
      </div>
    </div>
  )
}
