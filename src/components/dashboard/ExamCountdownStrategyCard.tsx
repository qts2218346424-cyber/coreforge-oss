import { useMemo, useState } from 'react'
import { CalendarClock, Check, ChevronDown, ChevronUp, Copy, Flame, Target } from 'lucide-react'
import {
  buildExamCountdownStrategy,
  exportCountdownStrategyMarkdown,
  type CountdownUrgency,
} from '../../features/study/examCountdownStrategy'

export interface ExamCountdownStrategyCardProps {
  daysRemaining: number
  targetLabel?: string
  dailyFocusMinutes?: number
}

const URGENCY_BADGE_MAP: Record<CountdownUrgency, string> = {
  low: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  medium: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
  high: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  critical: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
}

const BAR_COLORS = [
  'bg-blue-500 dark:bg-blue-400',
  'bg-indigo-500 dark:bg-indigo-400',
  'bg-emerald-500 dark:bg-emerald-400',
  'bg-amber-500 dark:bg-amber-400',
]

export default function ExamCountdownStrategyCard({
  daysRemaining,
  targetLabel,
  dailyFocusMinutes = 0,
}: ExamCountdownStrategyCardProps) {
  const [expanded, setExpanded] = useState(true)
  const [copied, setCopied] = useState(false)

  const plan = useMemo(
    () =>
      buildExamCountdownStrategy({
        daysRemaining,
        targetLabel,
        dailyFocusMinutes,
      }),
    [daysRemaining, targetLabel, dailyFocusMinutes]
  )

  const handleCopyMarkdown = async () => {
    const md = exportCountdownStrategyMarkdown(plan)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = md
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } finally {
        document.body.removeChild(textarea)
      }
    }
  }

  return (
    <section
      aria-label="考前倒计时阶段策略"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-colors dark:border-white/10 dark:bg-[#161922]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-zinc-100">
              <CalendarClock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              考前阶段策略
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${URGENCY_BADGE_MAP[plan.urgency]}`}
            >
              <Flame className="h-3 w-3" />
              {plan.phaseLabel}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-zinc-400">
              距初试 <strong className="text-slate-900 dark:text-zinc-100">{plan.daysRemaining}</strong> 天
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400">{plan.slogan}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              copied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '已复制策略' : '复制策略 Markdown'}
          </button>
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            aria-expanded={expanded}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? '收起' : '展开'}
          </button>
        </div>
      </div>

      {/* 今日推荐专注达成进度 */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-zinc-300">
            <Target className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            今日推荐专注：{plan.completedFocusMinutes} / {plan.targetFocusMinutes} 分钟
          </span>
          <span className="font-semibold text-slate-800 tabular-nums dark:text-zinc-100">
            {plan.focusProgressPct}%{plan.focusExceeded ? '（已超额）' : ''}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              plan.focusProgressPct >= 100
                ? 'bg-emerald-500 dark:bg-emerald-400'
                : 'bg-blue-600 dark:bg-blue-400'
            }`}
            style={{ width: `${plan.focusProgressPct}%` }}
          />
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* 学科黄金时间配比 */}
          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">学科黄金时间配比</div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
              {plan.subjectAllocations.map((item, idx) => (
                <div
                  key={item.subject}
                  title={`${item.subject} ${item.percent}%`}
                  className={BAR_COLORS[idx % BAR_COLORS.length]}
                  style={{ width: `${item.percent}%` }}
                />
              ))}
            </div>
            <ul className="space-y-1.5 pt-1">
              {plan.subjectAllocations.map((item, idx) => (
                <li key={item.subject} className="flex items-start gap-2 text-xs">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                  />
                  <span className="shrink-0 font-semibold text-slate-800 tabular-nums dark:text-zinc-100">
                    {item.subject} {item.percent}%
                  </span>
                  <span className="text-slate-500 dark:text-zinc-400">{item.focus}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 今日三项核心行动 */}
          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">今日三项核心行动</div>
            <ol className="space-y-2">
              {plan.coreActions.map((action, idx) => (
                <li key={action} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  )
}
