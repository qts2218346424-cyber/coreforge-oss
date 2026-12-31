import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import {
  computeMobileHeaderState,
  type MobileHeaderState,
} from '../../features/mobile/mobileHeaderState'

export interface MobileStickySubHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  rightSlot?: ReactNode
}

const BLUR_MAP = {
  none: 'bg-white/95 dark:bg-[#0f1117]/95 border-transparent',
  sm: 'bg-white/90 dark:bg-[#0f1117]/90 backdrop-blur-sm border-slate-200/60 dark:border-white/8',
  md: 'bg-white/82 dark:bg-[#0f1117]/82 backdrop-blur-md border-slate-200/80 dark:border-white/12 shadow-xs',
} as const

/**
 * 移动端吸顶紧凑子页眉：44px 返回热区、滚动自适应收起副标题并增强毛玻璃质感
 */
export default function MobileStickySubHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: MobileStickySubHeaderProps) {
  const prevYRef = useRef(0)
  const [state, setState] = useState<MobileHeaderState>({
    isCompact: false,
    showSubtitle: true,
    backdropBlurLevel: 'none',
    scrollDirection: 'idle',
  })

  useEffect(() => {
    const onScroll = () => {
      const y = typeof window !== 'undefined' ? window.scrollY : 0
      setState(computeMobileHeaderState({ scrollY: y, prevScrollY: prevYRef.current }))
      prevYRef.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`sticky top-[max(2.75rem,env(safe-area-inset-top,0px))] z-20 -mx-3 mb-3 flex items-center justify-between gap-2 border-b px-3 transition-all duration-200 md:hidden ${
        state.isCompact ? 'py-1.5' : 'py-2.5'
      } ${BLUR_MAP[state.backdropBlurLevel]}`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="返回上一页"
            className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-700 active:scale-95 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0">
          <div className={`truncate font-bold text-slate-900 dark:text-zinc-100 ${state.isCompact ? 'text-sm' : 'text-base'}`}>
            {title}
          </div>
          {subtitle && state.showSubtitle && (
            <div className="truncate text-[11px] text-slate-500 dark:text-zinc-400">{subtitle}</div>
          )}
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  )
}
