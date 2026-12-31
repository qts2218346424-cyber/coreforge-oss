import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { computeScrollTopFabState } from '../../features/mobile/mobileScrollTop'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

/**
 * 移动端返回顶部与阅读进度悬浮圆钮（44×44px，避让底部导航栏）
 */
export default function MobileBackToTopFab() {
  const [fab, setFab] = useState({ visible: false, readProgressPct: 0 })

  useEffect(() => {
    const sync = () => {
      const doc = document.documentElement
      setFab(
        computeScrollTopFabState({
          scrollY: window.scrollY,
          scrollHeight: doc.scrollHeight,
          clientHeight: window.innerHeight,
        })
      )
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  if (!fab.visible) return null

  return (
    <button
      type="button"
      aria-label="返回顶部"
      onClick={() => {
        triggerSafeHaptic('light', true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
      className="fixed bottom-[calc(var(--cf-mobile-bottom-offset,4.25rem)+0.75rem)] left-3 z-30 flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center justify-center rounded-full border border-slate-200/90 bg-white/92 text-slate-700 shadow-lg backdrop-blur-xl active:scale-95 dark:border-white/15 dark:bg-[#171b24]/92 dark:text-zinc-100 md:hidden"
    >
      <ArrowUp className="h-3.5 w-3.5" />
      <span className="text-[9px] font-bold leading-none tabular-nums">{fab.readProgressPct}%</span>
    </button>
  )
}
