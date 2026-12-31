import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import {
  evaluateHorizontalHint,
  type HorizontalHintState,
} from '../../features/mobile/horizontalOverflowHint'

export interface MobileHorizontalScrollHintProps {
  hintText?: string
  className?: string
  children: ReactNode
}

/**
 * 移动端横向溢出安全滚动容器：
 * 窄屏检测到内部宽于视口时显示柔和滑动提示胶囊，用户滑动后自动隐藏。
 */
export default function MobileHorizontalScrollHint({
  hintText = '左右滑动查看',
  className = '',
  children,
}: MobileHorizontalScrollHintProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [hint, setHint] = useState<HorizontalHintState>({
    isOverflowing: false,
    showHintPill: false,
    scrollProgressPct: 0,
    atStart: true,
    atEnd: true,
  })

  const measure = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setHint(
      evaluateHorizontalHint({
        scrollLeft: el.scrollLeft,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        dismissed,
      })
    )
  }, [dismissed])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  return (
    <div className={`relative max-w-full min-w-0 ${className}`}>
      {hint.showHintPill && (
        <div className="pointer-events-none absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur-sm md:hidden">
          <span>{hintText}</span>
          <ArrowRight className="h-3 w-3" />
        </div>
      )}
      <div
        ref={scrollerRef}
        onScroll={() => {
          if (!dismissed && scrollerRef.current && scrollerRef.current.scrollLeft > 16) {
            setDismissed(true)
          }
          measure()
        }}
        className="cf-mobile-scroll-x max-w-full"
      >
        {children}
      </div>
    </div>
  )
}
