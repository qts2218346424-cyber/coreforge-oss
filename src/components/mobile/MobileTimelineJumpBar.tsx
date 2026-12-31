import { useMemo } from 'react'
import { Calendar } from 'lucide-react'
import {
  buildHistoryEraBuckets,
  findActiveHistoryEraId,
} from '../../features/mobile/mobileTimelineJump'

export interface MobileTimelineJumpBarProps {
  availableYears: readonly number[]
  activeYear: number
  onJumpYear: (year: number) => void
}

export default function MobileTimelineJumpBar({
  availableYears,
  activeYear,
  onJumpYear,
}: MobileTimelineJumpBarProps) {
  const buckets = useMemo(() => buildHistoryEraBuckets(availableYears), [availableYears])
  const activeEraId = findActiveHistoryEraId(activeYear)

  if (buckets.length === 0) return null

  return (
    <div
      className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar px-0.5 py-1"
      role="region"
      aria-label="移动端史纲年代快跳条"
    >
      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 shrink-0 mr-0.5">
        <Calendar className="w-3.5 h-3.5" />
        <span>快跳</span>
      </span>
      {buckets.map((bucket) => {
        const isActive = bucket.id === activeEraId
        return (
          <button
            key={bucket.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onJumpYear(bucket.targetYear)}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-all cursor-pointer active:scale-95 ${
              isActive
                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{bucket.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {bucket.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
