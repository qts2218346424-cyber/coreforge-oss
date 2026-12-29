import { useState } from 'react'
import { Check, Copy, Gauge } from 'lucide-react'
import {
  buildDailyReadinessMarkdown,
  type ReadinessBreakdown,
} from '../../features/study/readinessIndex'

export default function ReadinessIndexCard({ result }: { result: ReadinessBreakdown }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      const md = buildDailyReadinessMarkdown(result)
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

  const dims = [
    { label: '任务执行', value: result.dimensions.execution, color: 'bg-indigo-500' },
    { label: '专注达成', value: result.dimensions.focus, color: 'bg-sky-500' },
    { label: '答题准确', value: result.dimensions.accuracy, color: 'bg-emerald-500' },
    { label: '积压健康', value: result.dimensions.backlog, color: 'bg-amber-500' },
  ]

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#12141a] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            今日备考健康指数
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 text-xs font-mono font-bold tabular-nums">
            {result.overallScore} / 100 · {result.grade}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
            copied
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-200'
          }`}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制战报' : '复制战报'}
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {dims.map(d => (
          <div key={d.label} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-zinc-400">{d.label}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-zinc-200">{d.value}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
              <div className={`h-full rounded-full ${d.color} transition-all`} style={{ width: `${d.value}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 dark:text-zinc-400">{result.nextAction}</p>
    </section>
  )
}
