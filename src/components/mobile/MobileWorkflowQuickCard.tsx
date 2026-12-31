import { useState } from 'react'
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import {
  countHighPriorityPresets,
  MOBILE_WORKFLOW_PRESETS,
} from '../../features/mobile/mobileWorkflowSummary'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileWorkflowQuickCardProps {
  onSelectPipeline: (pipelineId: any) => void
}

/**
 * 移动端工作流单手快捷触发折叠卡
 */
export default function MobileWorkflowQuickCard({
  onSelectPipeline,
}: MobileWorkflowQuickCardProps) {
  const [expanded, setExpanded] = useState(false)
  const highCount = countHighPriorityPresets(MOBILE_WORKFLOW_PRESETS)

  return (
    <section
      aria-label="移动端工作流快捷入口"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-white/10 dark:bg-[#161922] md:hidden"
    >
      <button
        type="button"
        onClick={() => {
          triggerSafeHaptic('light', true)
          setExpanded((v) => !v)
        }}
        aria-expanded={expanded}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left"
      >
        <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          快捷治理入口（{highCount} 项推荐）
        </span>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {expanded && (
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3 dark:border-white/10">
          {MOBILE_WORKFLOW_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                triggerSafeHaptic('light', true)
                onSelectPipeline(preset.id)
              }}
              className="flex min-h-[56px] cursor-pointer flex-col items-start justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-left active:scale-95 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">{preset.label}</span>
              <span className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 dark:text-zinc-400">{preset.desc}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
