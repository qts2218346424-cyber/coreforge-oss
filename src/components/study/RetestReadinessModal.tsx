import { useEffect, useState } from 'react'
import { Check, Copy, Download, Target, X } from 'lucide-react'
import {
  buildRetestDossierMarkdown,
  type RetestReadinessReport,
} from '../../features/study/retestReadiness'

interface RetestReadinessModalProps {
  open: boolean
  report: RetestReadinessReport
  interviewHistory: Array<{ role: string; content: string }>
  onClose: () => void
  onPickSubject: (subject: string) => void
  onPickQuestion: (questionId: string, subject: string) => void
}

export default function RetestReadinessModal({
  open,
  report,
  interviewHistory,
  onClose,
  onPickSubject,
  onPickQuestion,
}: RetestReadinessModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const buildDoc = () => buildRetestDossierMarkdown(report, interviewHistory)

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
    a.download = `复试准备度诊断_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="复试准备度诊断"
    >
      <div
        className="w-full max-w-2xl max-h-[82vh] rounded-2xl bg-white dark:bg-[#12141a] border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden text-slate-800 dark:text-zinc-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="flex items-center gap-1.5 text-sm font-bold">
            <Target className="w-4 h-4 text-indigo-500" />
            复试准备度诊断 · {report.overallPct}%（{report.readinessLevel}）
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                copied
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制' : '复制手册'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              aria-label="下载复试诊断手册"
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭复试诊断"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>分科掌握度（点击切换筛选）</span>
              {report.recommendedSubject && (
                <span className="text-amber-600 dark:text-amber-300 text-[11px]">
                  建议优先攻克：{report.recommendedSubject}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {report.bySubject.map(stat => (
                <button
                  key={stat.subject}
                  type="button"
                  onClick={() => { onPickSubject(stat.subject); onClose() }}
                  className="text-left rounded-xl border border-slate-200 dark:border-white/10 p-2.5 hover:border-indigo-400 cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{stat.subject}</span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                      {stat.mastered}/{stat.total} ({stat.ratePct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${stat.ratePct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-bold">待攻克题目（{report.unmasteredQuestions.length}）</div>
            {report.unmasteredQuestions.length > 0 ? (
              <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                {report.unmasteredQuestions.slice(0, 20).map(q => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => { onPickQuestion(q.id, q.subject); onClose() }}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.04] hover:bg-indigo-50 dark:hover:bg-indigo-500/10 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="truncate">{q.question}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 shrink-0">
                      {q.subject}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-emerald-600 dark:text-emerald-300">
                全部高频复试问题已标为掌握！
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
