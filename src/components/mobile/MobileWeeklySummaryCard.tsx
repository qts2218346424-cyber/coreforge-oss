import { useState } from 'react'
import { Award, Check, Copy } from 'lucide-react'
import { buildWeeklyPosterSummary } from '../../features/mobile/mobileWeeklyPoster'

export interface MobileWeeklySummaryCardProps {
  studyMinutes?: number
  questionsSolved?: number
  accuracyPercent?: number
  streakDays?: number
}

export default function MobileWeeklySummaryCard({
  studyMinutes = 0,
  questionsSolved = 0,
  accuracyPercent = 0,
  streakDays = 0,
}: MobileWeeklySummaryCardProps) {
  const [copied, setCopied] = useState(false)
  const summary = buildWeeklyPosterSummary({
    studyMinutes,
    questionsSolved,
    accuracyPercent,
    streakDays,
  })

  const handleCopy = () => {
    navigator.clipboard?.writeText?.(summary.shareText)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="md:hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 shadow-md space-y-3"
      aria-label="移动端学习周报摘要卡"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold">
          <Award className="w-4 h-4 text-amber-400" />
          <span>本周打卡摘要</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-amber-200">
          {summary.badgeTitle}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-white/10 py-2 px-1">
          <div className="text-[10px] text-slate-300">时长</div>
          <div className="text-xs font-bold font-mono mt-0.5">{summary.hoursLabel}</div>
        </div>
        <div className="rounded-xl bg-white/10 py-2 px-1">
          <div className="text-[10px] text-slate-300">刷题</div>
          <div className="text-xs font-bold font-mono mt-0.5">{questionsSolved} 题</div>
        </div>
        <div className="rounded-xl bg-white/10 py-2 px-1">
          <div className="text-[10px] text-slate-300">连签</div>
          <div className="text-xs font-bold font-mono mt-0.5">{streakDays} 天</div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="w-full min-h-[38px] rounded-xl bg-white/15 hover:bg-white/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-emerald-200">已复制文字周报</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>复制本周战报</span>
          </>
        )}
      </button>
    </div>
  )
}
