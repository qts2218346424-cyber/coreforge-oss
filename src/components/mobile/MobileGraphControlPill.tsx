import { Network, Route } from 'lucide-react'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileGraphControlPillProps {
  nodeCount: number
  onOpenPathPlanner: () => void
}

/**
 * 移动端知识图谱右下角悬浮拇指控制胶囊
 */
export default function MobileGraphControlPill({
  nodeCount,
  onOpenPathPlanner,
}: MobileGraphControlPillProps) {
  return (
    <div className="fixed bottom-[calc(var(--cf-mobile-bottom-offset,4.25rem)+0.75rem)] right-3 z-30 flex items-center gap-1.5 rounded-full border border-slate-200/85 bg-white/92 p-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#171b24]/92 md:hidden">
      <span className="inline-flex items-center gap-1 px-2 text-[11px] font-semibold text-slate-600 tabular-nums dark:text-zinc-300">
        <Network className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        {nodeCount}
      </span>
      <button
        type="button"
        onClick={() => {
          triggerSafeHaptic('light', true)
          onOpenPathPlanner()
        }}
        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full bg-slate-900 px-3 text-xs font-bold text-white active:scale-95 dark:bg-indigo-600"
      >
        <Route className="h-3.5 w-3.5" />
        路径规划
      </button>
    </div>
  )
}
