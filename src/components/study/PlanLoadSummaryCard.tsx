import { useState } from 'react'
import { Activity, Check, Copy } from 'lucide-react'
import { buildPlanLoadMarkdown, type PlanLoadReport } from '../../features/study/planLoadBalancer'

const DOMAIN_NAMES: Record<string, string> = {
  cs_408: '408',
  math: '数学',
  english: '英语',
  politics: '政治',
  med_306: '306',
  edu_311: '311',
  general: '通用',
}

export default function PlanLoadSummaryCard({ report }: { report: PlanLoadReport }) {
  const [copied, setCopied] = useState(false)

  const badgeCls =
    report.status === '过载'
      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
      : report.status === '轻载'
        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'

  const handleCopy = async () => {
    try {
      const md = buildPlanLoadMarkdown(report)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(md)
      } else {
        const ta = document.createElement('textarea')
        ta.value = md
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#12141a] p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Activity className="w-4 h-4 text-indigo-500 shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100">
            今日负载诊断
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeCls}`}>
            {report.status} · {report.utilizationPct}%
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            已排 {report.plannedMinutes}m / 预算 {report.budgetMinutes}m · 剩 {report.remainingMinutes}m
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
            copied
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-200'
          }`}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? '已复制' : '复制负载报告'}
        </button>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            report.status === '过载' ? 'bg-rose-500' : report.status === '轻载' ? 'bg-sky-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${Math.min(100, report.utilizationPct)}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
        <span>{report.advice}</span>
        {report.byDomain.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {report.byDomain.slice(0, 4).map(d => (
              <span key={d.domain} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 font-mono text-[10px]">
                {DOMAIN_NAMES[d.domain] || d.domain} {d.minutes}m
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
