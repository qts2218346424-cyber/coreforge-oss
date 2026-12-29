import { useState } from 'react'
import { BarChart3, Check, Copy, Download, Trash2 } from 'lucide-react'
import {
  buildPomodoroLogMarkdown,
  type PomodoroAnalyticsSummary,
  type PomodoroSessionLog,
} from '../../features/study/pomodoroAnalytics'

const SUBJECT_META: Array<{ key: PomodoroSessionLog['subject']; label: string; color: string }> = [
  { key: '408', label: '计算机 408', color: 'bg-sky-500' },
  { key: 'math', label: '考研数学', color: 'bg-indigo-500' },
  { key: 'english', label: '考研英语', color: 'bg-emerald-500' },
  { key: 'politics', label: '考研政治', color: 'bg-amber-500' },
]

interface PomodoroAnalyticsCardProps {
  summary: PomodoroAnalyticsSummary
  logs: PomodoroSessionLog[]
  onClear: () => void
}

export default function PomodoroAnalyticsCard({
  summary,
  logs,
  onClear,
}: PomodoroAnalyticsCardProps) {
  const [copied, setCopied] = useState(false)
  const maxDayMins = Math.max(1, ...summary.last7Days.map(d => d.minutes))

  const buildDoc = () => buildPomodoroLogMarkdown(summary, logs)

  const handleCopy = async () => {
    try {
      const md = buildDoc()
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

  const handleDownload = () => {
    const blob = new Blob([buildDoc()], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `番茄专注统计_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
          <BarChart3 className="w-4 h-4 text-accent-orange" />
          专注复盘日志与近 7 天分布
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
              copied
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制报告'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            aria-label="下载专注统计报告"
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="清空专注日志"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-2.5">
          <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">{summary.totalMinutes}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">累计分钟</div>
        </div>
        <div className="rounded-xl bg-orange-50 dark:bg-orange-950/40 p-2.5">
          <div className="text-lg font-bold tabular-nums text-accent-orange">{summary.weekMinutes}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">近 7 天</div>
        </div>
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5">
          <div className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-300">{summary.streakDays}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">连续天数</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">近 7 天专注时长</div>
          <div className="flex items-end gap-2 h-24 px-1">
            {summary.last7Days.map(day => (
              <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                <div className="w-full flex items-end justify-center h-16">
                  <div
                    title={`${day.dateKey}: ${day.minutes} 分钟`}
                    className={`w-full max-w-[26px] rounded-t-md transition-all ${
                      day.minutes > 0 ? 'bg-accent-orange' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                    style={{ height: `${Math.max(6, Math.round((day.minutes / maxDayMins) * 100))}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-400">{day.dateKey.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">学科时长分布</div>
          <div className="space-y-2">
            {SUBJECT_META.map(meta => {
              const mins = summary.bySubject[meta.key] || 0
              const pct = summary.totalMinutes > 0 ? Math.round((mins / summary.totalMinutes) * 100) : 0
              return (
                <div key={meta.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">{meta.label}</span>
                    <span className="font-mono text-slate-400">{mins}m ({pct}%)</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${meta.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
