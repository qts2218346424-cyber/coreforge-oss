import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeftRight, Minimize2, Maximize2 } from 'lucide-react'
import {
  computeMobileTableScrollState,
  getMobileTableDensityClass,
  type MobileTableScrollState,
} from '../../features/mobile/mobileTableScroll'

export interface MobileTableWrapperProps {
  children: ReactNode
}

const INITIAL_SCROLL: MobileTableScrollState = {
  overflowed: false,
  canScrollLeft: false,
  canScrollRight: false,
  scrollPercent: 0,
}

export default function MobileTableWrapper({ children }: MobileTableWrapperProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const [compact, setCompact] = useState(false)
  const [scrollState, setScrollState] = useState<MobileTableScrollState>(INITIAL_SCROLL)

  const measure = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setScrollState(
      computeMobileTableScrollState({
        scrollLeft: el.scrollLeft,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }),
    )
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [measure, compact])

  return (
    <div className="my-1.5 sm:my-2 rounded-lg border border-cream-200 dark:border-white/10 shadow-xs overflow-hidden">
      {scrollState.overflowed && (
        <div className="md:hidden flex items-center justify-between gap-2 px-2.5 py-1 bg-slate-50/90 dark:bg-slate-800/70 border-b border-cream-200/80 dark:border-white/10 text-[10px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 truncate">
            <ArrowLeftRight className="w-3 h-3 shrink-0 text-indigo-500" />
            <span>左右滑动查看完整列</span>
          </span>
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            className="min-h-[24px] px-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center gap-0.5 font-medium shrink-0 cursor-pointer"
          >
            {compact ? <Maximize2 className="w-2.5 h-2.5" /> : <Minimize2 className="w-2.5 h-2.5" />}
            <span>{compact ? '标准' : '紧凑'}</span>
          </button>
        </div>
      )}

      <div className="relative">
        {scrollState.canScrollLeft && (
          <div
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-slate-900/10 to-transparent z-10"
          />
        )}
        {scrollState.canScrollRight && (
          <div
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-slate-900/10 to-transparent z-10"
          />
        )}
        <div ref={scrollerRef} onScroll={measure} className="overflow-x-auto">
          <table
            className={`min-w-full text-left text-2xs sm:text-xs border-collapse ${getMobileTableDensityClass(compact)}`}
          >
            {children}
          </table>
        </div>
      </div>
    </div>
  )
}
