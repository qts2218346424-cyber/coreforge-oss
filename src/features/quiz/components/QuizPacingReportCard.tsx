import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Download, Timer } from 'lucide-react'
import {
  analyzeQuizPacing,
  buildQuizPacingMarkdown,
  type PacingStatus,
  type QuizPacingInput,
} from '../utils/quizPacingAnalytics'

interface QuizPacingReportCardProps {
  result: QuizPacingInput
  title?: string
}

const STATUS_STYLE: Record<PacingStatus, string> = {
  fast_accurate: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
  balanced: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/70',
  rushed: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
  slow: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
  overtime: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
}

export default function QuizPacingReportCard({ result, title = '刷题节奏复盘' }: QuizPacingReportCardProps) {
  const [expanded, setExpanded] = useState(true)
  const [copied, setCopied] = useState(false)

  const report = useMemo(() => analyzeQuizPacing(result), [result])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildQuizPacingMarkdown(title, report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildQuizPacingMarkdown(title, report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `刷题节奏复盘_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shrink-0">
            <Timer className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                刷题节奏与失分归因分析
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLE[report.pacingStatus]}`}>
                {report.pacingLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              均题耗时 {report.avgSecondsPerQuestion}s
              {report.budgetUsagePercent !== null ? ` · 预算用时 ${report.budgetUsagePercent}%` : ''}
              {report.unansweredQuestions > 0 ? ` · 未答 ${report.unansweredQuestions} 题` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制报告'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-bold hover:opacity-90 cursor-pointer"
          >
            {expanded ? '收起' : '展开'}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
              主要失分学科（Top 3）
            </div>
            {report.subjectErrorRanking.length === 0 ? (
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                本轮全部答对，无失分学科！
              </div>
            ) : (
              report.subjectErrorRanking.slice(0, 3).map((item) => (
                <div key={item.subject} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>{item.subject}</span>
                    <span>错 {item.wrongCount} 题（占 {item.errorSharePercent}%）</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${item.errorSharePercent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
              考场节奏改进建议
            </div>
            <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
              {report.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-indigo-500 font-bold shrink-0">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
