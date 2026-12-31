import { RotateCcw } from 'lucide-react'
import {
  hasActiveMobileFilters,
  toggleFilterChip,
} from '../../features/mobile/mobileFilterChips'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileFilterChipOption {
  id: string
  label: string
  count?: number
}

export interface MobileFilterChipBarProps {
  options: ReadonlyArray<MobileFilterChipOption>
  selectedIds: ReadonlyArray<string>
  onChange: (nextIds: string[]) => void
  multiSelect?: boolean
  resetId?: string
  showResetButton?: boolean
  ariaLabel?: string
}

/**
 * 移动端单行横滑筛选胶囊条（40px 舒适触控热区 + 轻震反馈）
 */
export default function MobileFilterChipBar({
  options,
  selectedIds,
  onChange,
  multiSelect = false,
  resetId = 'all',
  showResetButton = false,
  ariaLabel = '筛选条件',
}: MobileFilterChipBarProps) {
  const showReset = showResetButton && hasActiveMobileFilters(selectedIds, resetId)

  return (
    <div
      aria-label={ariaLabel}
      className="cf-mobile-scroll-x flex snap-x items-center gap-1.5 py-0.5 md:hidden"
    >
      {options.map((opt) => {
        const active = selectedIds.includes(opt.id)
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => {
              triggerSafeHaptic('light', true)
              onChange(toggleFilterChip(selectedIds, opt.id, multiSelect, resetId))
            }}
            className={`min-h-[40px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-all active:scale-95 ${
              active
                ? 'border-slate-900 bg-slate-900 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-600'
                : 'border-slate-200 bg-white text-slate-600 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-300'
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span className="ml-1 text-[10px] opacity-75 tabular-nums">{opt.count}</span>
            )}
          </button>
        )
      })}
      {showReset && (
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            onChange([resetId])
          }}
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-slate-300 px-3 text-xs font-semibold text-slate-500 active:scale-95 dark:border-white/20 dark:text-zinc-400"
        >
          <RotateCcw className="h-3 w-3" />
          重置
        </button>
      )}
    </div>
  )
}
