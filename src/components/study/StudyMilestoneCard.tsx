import { useMemo, useState } from 'react'
import { CalendarRange, Check, Copy, Download } from 'lucide-react'
import {
  buildBackwardMilestones,
  buildMilestonePlanMarkdown,
} from '../../features/study/studyMilestonePlanner'

function defaultExamDate(): string {
  const now = new Date()
  const year = now.getMonth() >= 11 && now.getDate() > 22 ? now.getFullYear() + 1 : now.getFullYear()
  return `${year}-12-20`
}

export default function StudyMilestoneCard() {
  const [examDate, setExamDate] = useState(defaultExamDate)
  const [copied, setCopied] = useState(false)

  const report = useMemo(() => buildBackwardMilestones(examDate), [examDate])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMilestonePlanMarkdown(report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildMilestonePlanMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `考研阶段倒排里程碑_${examDate}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shrink-0">
            <CalendarRange className="w-4 h-4" />
          </span>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              备考阶段里程碑倒排引擎
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              距目标初试（{report.examDate}）剩余 <strong>{report.daysRemaining}</strong> 天
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
          >
            <Download className="w-3 h-3" />
            导出 MD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {report.phases.map((p, idx) => (
          <div
            key={p.key}
            className={`rounded-xl border p-3 space-y-1.5 ${
              idx === 0
                ? 'border-indigo-300 bg-indigo-50/50 dark:bg-indigo-950/30 dark:border-indigo-800'
                : 'border-slate-200/80 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span>{p.label}</span>
              <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{p.daysAllocated}天</span>
            </div>
            <div className="text-[10px] font-mono text-slate-400">{p.startDate} ~ {p.endDate}</div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{p.focusSummary}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
