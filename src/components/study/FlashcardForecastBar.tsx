import { useMemo, useState } from 'react'
import { CalendarClock, Check, ChevronDown, ChevronUp, Copy, Download } from 'lucide-react'
import {
  buildFlashcardForecast,
  buildFlashcardForecastMarkdown,
  type FlashcardForecastInput,
  type ReviewPressureLevel,
} from '../../features/study/flashcardForecast'

interface FlashcardForecastBarProps {
  cards: FlashcardForecastInput[]
}

const PRESSURE_META: Record<ReviewPressureLevel, { label: string; cls: string }> = {
  light: { label: '负荷轻松', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300' },
  moderate: { label: '负荷适中', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300' },
  heavy: { label: '负荷偏高', cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300' },
}

export default function FlashcardForecastBar({ cards }: FlashcardForecastBarProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const report = useMemo(() => buildFlashcardForecast(cards), [cards])
  const maxDue = Math.max(1, ...report.days.map((d) => d.dueCount))
  const meta = PRESSURE_META[report.pressureLevel]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildFlashcardForecastMarkdown(report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildFlashcardForecastMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `闪卡7日复习预测_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <CalendarClock className="w-4 h-4 text-indigo-600 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-slate-100">7 日记忆曲线压力预测</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.cls}`}>
                {meta.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              今日待复习 {report.days[0]?.dueCount ?? 0} 张（逾期 {report.overdueCount}）· 7 日累计 {report.next7DaysTotal} 张 · 易忘 {report.forgottenCount} 张
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
          >
            {expanded ? '收起' : '排期图'}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2.5">
          <div className="grid grid-cols-7 gap-1.5 items-end h-20">
            {report.days.map((d) => {
              const heightPct = d.dueCount > 0 ? Math.max(12, Math.round((d.dueCount / maxDue) * 100)) : 4
              return (
                <div key={d.date} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[10px] font-mono text-slate-500 tabular-nums">{d.dueCount}</span>
                  <div className="w-full max-w-[32px] flex-1 flex items-end bg-slate-200/60 dark:bg-slate-800 rounded-md overflow-hidden">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        d.dayOffset === 0 ? 'bg-indigo-600' : 'bg-indigo-400/80'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 truncate">{d.label}</span>
                </div>
              )
            })}
          </div>
          <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            {report.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-indigo-500 font-bold shrink-0">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
