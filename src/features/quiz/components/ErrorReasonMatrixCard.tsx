import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Download, PieChart } from 'lucide-react'
import {
  analyzeErrorReasonMatrix,
  buildErrorReasonMatrixMarkdown,
  type ErrorMatrixInput,
} from '../utils/errorReasonMatrix'

interface ErrorReasonMatrixCardProps {
  errors: ErrorMatrixInput[]
}

export default function ErrorReasonMatrixCard({ errors }: ErrorReasonMatrixCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const report = useMemo(() => analyzeErrorReasonMatrix(errors), [errors])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildErrorReasonMatrixMarkdown(report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildErrorReasonMatrixMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `错题错因归因复盘_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#12141a] shadow-2xs overflow-hidden">
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <PieChart className="w-4 h-4 text-rose-500 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-slate-100">错因归因矩阵</span>
              {report.primaryWeakness && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300">
                  首要：{report.primaryWeakness.label} ({report.primaryWeakness.sharePercent}%)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              共 {report.totalErrors} 题 · 待攻克 {report.activeErrors} 题 · 掌握率 {report.masteryRate}%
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
            {expanded ? '收起' : '展开归因'}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {report.buckets.map((b) => (
              <div key={b.key} className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="font-bold text-slate-800 dark:text-slate-100">{b.label}</span>
                  <span className="text-slate-500">{b.count} 题 ({b.sharePercent}%)</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-rose-500" style={{ width: `${b.sharePercent}%` }} />
                </div>
                {b.topSubjects.length > 0 && (
                  <div className="text-[10px] text-slate-400 truncate">高发：{b.topSubjects.join('、')}</div>
                )}
              </div>
            ))}
          </div>
          <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            {report.actionTips.map((t, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold shrink-0">•</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
