import { useMemo, useState } from 'react'
import { Check, CheckCircle2, ChevronDown, ChevronUp, Copy, Download, FileCheck, XCircle } from 'lucide-react'
import {
  POLITICS_RUBRIC_PROMPTS,
  buildSubjectiveGraderMarkdown,
  evaluateSubjectiveAnswer,
} from '../../features/study/politicsSubjectiveRubric'

export default function SubjectiveRubricGraderCard() {
  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(POLITICS_RUBRIC_PROMPTS[0].id)
  const [answer, setAnswer] = useState('')
  const [copied, setCopied] = useState(false)

  const prompt = useMemo(
    () => POLITICS_RUBRIC_PROMPTS.find((p) => p.id === selectedId) || POLITICS_RUBRIC_PROMPTS[0],
    [selectedId]
  )
  const result = useMemo(() => evaluateSubjectiveAnswer(prompt, answer), [prompt, answer])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSubjectiveGraderMarkdown(prompt, answer, result))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildSubjectiveGraderMarkdown(prompt, answer, result)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `政治主观题自测_${prompt.id}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-amber-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            主观分析题采分点自测打分器
          </span>
          {answer.trim() && (
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200">
              预估 {result.earnedScore}/{result.maxScore} 分
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 cursor-pointer"
        >
          {open ? '收起' : '展开自测'}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {open && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex flex-wrap gap-1.5">
            {POLITICS_RUBRIC_PROMPTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setSelectedId(p.id); setAnswer('') }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  p.id === selectedId
                    ? 'bg-amber-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.subject} · {p.title}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200/70 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs font-medium text-slate-800 dark:text-slate-100">
            <strong>【题干】</strong>{prompt.question}
          </div>

          <textarea
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="请使用「第一、第二、第三」分点输入你的采分要点..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[...result.hitPoints, ...result.missingPoints].map((pt) => (
              <div
                key={pt.id}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-2 ${
                  pt.matched
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-500 dark:bg-slate-900 dark:border-slate-700'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  {pt.matched ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0 text-slate-400" />}
                  <span className="truncate">{pt.label}</span>
                </span>
                <span className="font-mono shrink-0">{pt.matched ? `+${pt.weight}` : `-${pt.weight}`}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-slate-500">{result.suggestions[0]}</div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copied ? '已复制' : '复制复盘'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-amber-600 text-white text-[11px] font-bold cursor-pointer"
              >
                <Download className="w-3 h-3" />
                导出 MD
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
