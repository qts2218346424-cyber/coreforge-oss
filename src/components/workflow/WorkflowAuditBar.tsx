import { useMemo, useState } from 'react'
import { Activity, ArrowRight, Check, ChevronDown, ChevronUp, Copy, Download, RefreshCw } from 'lucide-react'
import { useVaultHealth } from '../../hooks/useVaultData'
import {
  buildWorkflowAuditMarkdown,
  evaluateWorkflowHealth,
  type WorkflowHealthGrade,
} from '../../features/study/workflowAudit'

interface WorkflowAuditBarProps {
  onSelectPipeline?: (pipelineKey: string) => void
}

const GRADE_META: Record<WorkflowHealthGrade, { label: string; cls: string }> = {
  excellent: { label: '结构优秀', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70' },
  good: { label: '运行良好', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/70' },
  attention: { label: '建议关注', cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70' },
  critical: { label: '亟待治理', cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70' },
}

export default function WorkflowAuditBar({ onSelectPipeline }: WorkflowAuditBarProps) {
  const { report, loading, reload } = useVaultHealth()
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const audit = useMemo(() => evaluateWorkflowHealth(report), [report])
  const grade = GRADE_META[audit.grade]

  const handleCopy = async () => {
    const md = buildWorkflowAuditMarkdown(audit)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildWorkflowAuditMarkdown(audit)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `知识库工作流审计_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden shrink-0">
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 dark:bg-indigo-600 text-white shrink-0">
            <Activity className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                知识库健康审计概览
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${grade.cls}`}>
                {audit.score} 分 · {grade.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              笔记 {audit.totalNotes} 篇 · 双链密度 {audit.linkDensity} · 孤立 {audit.orphanNotes} 篇 · 失效双链 {audit.danglingLinks} 条
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => reload()}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            重新审计
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制清单'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 dark:bg-indigo-600 text-white hover:opacity-90 cursor-pointer"
          >
            行动清单 ({audit.actionChecklist.length})
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 grid grid-cols-1 md:grid-cols-2 gap-2">
          {audit.actionChecklist.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 flex items-start justify-between gap-2.5"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      item.priority === 'P0'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : item.priority === 'P1'
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {item.priority}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {item.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.detail}
                </p>
              </div>
              {onSelectPipeline && (
                <button
                  type="button"
                  onClick={() => onSelectPipeline(item.recommendedPipeline)}
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 shrink-0 cursor-pointer"
                >
                  前往
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
