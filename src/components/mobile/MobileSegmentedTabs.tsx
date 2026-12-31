import { useCallback, useEffect, useRef, useState } from 'react'
import {
  computeCenterScrollLeft,
  computeScrollEdges,
  type ScrollEdgeState,
} from '../../features/mobile/segmentedTabsCalc'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileSegmentedTabItem {
  id: string
  label: string
  badge?: string | number
}

export interface MobileSegmentedTabsProps {
  items: ReadonlyArray<MobileSegmentedTabItem>
  activeId: string
  onChange: (id: string) => void
  ariaLabel?: string
}

/**
 * 移动端横向吸附分段胶囊栏（自动居中选中项 + 左右渐隐提示 + 轻量触觉反馈）
 */
export default function MobileSegmentedTabs({
  items,
  activeId,
  onChange,
  ariaLabel = '页面分段导航',
}: MobileSegmentedTabsProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const [edges, setEdges] = useState<ScrollEdgeState>({
    isScrollable: false,
    showLeftFade: false,
    showRightFade: false,
  })

  const updateEdges = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setEdges(
      computeScrollEdges({
        scrollLeft: el.scrollLeft,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      })
    )
  }, [])

  useEffect(() => {
    updateEdges()
    const el = scrollRef.current
    const activeBtn = itemRefs.current.get(activeId)
    if (el && activeBtn) {
      const targetLeft = computeCenterScrollLeft({
        itemLeft: activeBtn.offsetLeft,
        itemWidth: activeBtn.offsetWidth,
        containerWidth: el.clientWidth,
        maxScrollLeft: Math.max(0, el.scrollWidth - el.clientWidth),
      })
      if (typeof el.scrollTo === 'function') {
        el.scrollTo({ left: targetLeft, behavior: 'smooth' })
      }
    }
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [activeId, items.length, updateEdges])

  if (items.length === 0) return null

  return (
    <div className="relative md:hidden" aria-label={ariaLabel}>
      {edges.showLeftFade && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-white via-white/80 to-transparent dark:from-[#0f1117] dark:via-[#0f1117]/80" />
      )}
      {edges.showRightFade && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-white via-white/80 to-transparent dark:from-[#0f1117] dark:via-[#0f1117]/80" />
      )}
      <div
        ref={scrollRef}
        onScroll={updateEdges}
        role="tablist"
        className="cf-mobile-scroll-x flex snap-x snap-mandatory items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]"
      >
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) itemRefs.current.set(item.id, node)
                else itemRefs.current.delete(item.id)
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (!active) {
                  triggerSafeHaptic('light', true)
                  onChange(item.id)
                }
              }}
              className={`min-h-[40px] shrink-0 snap-center cursor-pointer whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-all active:scale-95 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#1e2330] dark:text-zinc-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge !== '' && (
                <span className="ml-1 inline-flex rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-zinc-200">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
