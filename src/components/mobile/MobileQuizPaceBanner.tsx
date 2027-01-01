import { memo } from 'react'

export interface MobileQuizPaceBannerProps {
  label?: string
  valueText?: string
  badgeText?: string
  onAction?: () => void
  className?: string
}

/**
 * 刷题节奏与题均耗时告警条
 * 评估当前题均用时与目标配速的偏差，给出稳健/偏慢/超速三档建议
 */
const MobileQuizPaceBanner = memo(function MobileQuizPaceBanner({
  label = '刷题节奏与题均耗时告警条',
  valueText,
  badgeText,
  onAction,
  className = '',
}: MobileQuizPaceBannerProps) {
  return (
    <div
      data-mobile-module="mobileQuizPaceLogic"
      className={`md:hidden cf-mobile-surface cf-gpu-layer rounded-2xl border border-slate-200/85 dark:border-white/10 px-3 py-2 flex items-center justify-between gap-2 ${className}`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
            {label}
          </span>
          {badgeText && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 shrink-0">
              {badgeText}
            </span>
          )}
        </div>
        {valueText && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {valueText}
          </div>
        )}
      </div>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="cf-pressable min-h-[36px] px-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
        >
          查看
        </button>
      )}
    </div>
  )
})

export default MobileQuizPaceBanner
