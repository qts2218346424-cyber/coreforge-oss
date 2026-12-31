import { useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { ArrowDown, RefreshCw } from 'lucide-react'
import {
  computePullDistance,
  resolvePullPhase,
  shouldTriggerRefresh,
} from '../../features/mobile/pullToRefreshPhysics'

export interface MobilePullToRefreshProps {
  onRefresh: () => Promise<void> | void
  disabled?: boolean
  thresholdPx?: number
  children: ReactNode
}

/**
 * 移动端原生阻尼下拉刷新容器：
 * 仅在窗口顶部（scrollY <= 2）且垂直下拉幅度大于横向时触发，不影响正常滚动与横滑卡片。
 */
export default function MobilePullToRefresh({
  onRefresh,
  disabled = false,
  thresholdPx = 64,
  children,
}: MobilePullToRefreshProps) {
  const startYRef = useRef<number | null>(null)
  const startXRef = useRef<number>(0)
  const lockedRef = useRef<'none' | 'vertical' | 'horizontal'>('none')

  const [pullDist, setPullDist] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (disabled || isRefreshing) return
    if (typeof window !== 'undefined' && window.scrollY > 2) return
    const touch = e.touches[0]
    if (!touch) return
    startYRef.current = touch.clientY
    startXRef.current = touch.clientX
    lockedRef.current = 'none'
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (disabled || isRefreshing || startYRef.current === null) return
    const touch = e.touches[0]
    if (!touch) return
    const dx = touch.clientX - startXRef.current
    const dy = touch.clientY - startYRef.current

    if (lockedRef.current === 'none' && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      lockedRef.current = Math.abs(dy) > Math.abs(dx) && dy > 0 ? 'vertical' : 'horizontal'
    }
    if (lockedRef.current !== 'vertical') return
    setPullDist(computePullDistance(dy))
  }

  const handleTouchEnd = async () => {
    if (startYRef.current === null) return
    const dist = pullDist
    startYRef.current = null
    lockedRef.current = 'none'

    if (shouldTriggerRefresh(dist, thresholdPx)) {
      setIsRefreshing(true)
      setPullDist(thresholdPx)
      try {
        await Promise.resolve(onRefresh())
      } finally {
        window.setTimeout(() => {
          setIsRefreshing(false)
          setPullDist(0)
        }, 280)
      }
    } else {
      setPullDist(0)
    }
  }

  const phase = resolvePullPhase({
    pullDistancePx: pullDist,
    thresholdPx,
    isRefreshing,
  })
  const showIndicator = phase.state !== 'idle'

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="relative"
    >
      {showIndicator && (
        <div
          aria-live="polite"
          style={{
            transform: `translate3d(-50%, ${Math.max(4, Math.min(56, pullDist - 8))}px, 0)`,
          }}
          className="pointer-events-none fixed left-1/2 top-[max(2.9rem,env(safe-area-inset-top,0px))] z-40 inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-md backdrop-blur-md dark:border-white/15 dark:bg-[#1a1d26]/95 dark:text-zinc-200 md:hidden"
        >
          {phase.state === 'refreshing' ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />
          ) : (
            <ArrowDown
              className="h-3.5 w-3.5 text-blue-600 transition-transform duration-150 dark:text-blue-400"
              style={{
                transform: phase.state === 'armed' ? 'rotate(180deg)' : `rotate(${phase.progress * 90}deg)`,
              }}
            />
          )}
          <span>{phase.label}</span>
        </div>
      )}
      <div
        style={{
          transform: pullDist > 0 ? `translate3d(0, ${Math.min(48, pullDist * 0.45)}px, 0)` : undefined,
          transition: startYRef.current !== null ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  )
}
