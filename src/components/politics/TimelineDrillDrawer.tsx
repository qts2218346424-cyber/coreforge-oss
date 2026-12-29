import { useMemo, useState } from 'react'
import { Check, CheckCircle2, ChevronDown, ChevronUp, Copy, Download, MapPin, RefreshCw, Target, XCircle } from 'lucide-react'
import type { HistoryItem } from '../../data/historyTimelineData'
import {
  buildTimelineCheatSheetMarkdown,
  evaluateTimelineDrill,
  generateTimelineDrillQuestions,
} from '../../features/study/politicsTimelineQuiz'

interface TimelineDrillDrawerProps {
  items: HistoryItem[]
  isCinema?: boolean
  onJumpToYear?: (year: number) => void
}

const ERA_LABEL_MAP: Record<string, string> = {
  old_democratic: '旧民主主义',
  new_democratic: '新民主主义',
  socialist_revolution: '社会主义建设',
  reform_new_era: '改革开放与新时代',
}

export default function TimelineDrillDrawer({
  items,
  isCinema = false,
  onJumpToYear,
}: TimelineDrillDrawerProps) {
  const [open, setOpen] = useState(false)
  const [seed, setSeed] = useState(2027)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [copied, setCopied] = useState(false)

  const questions = useMemo(
    () => generateTimelineDrillQuestions(items, 5, seed),
    [items, seed]
  )

  const evaluation = useMemo(
    () => evaluateTimelineDrill(questions, answers),
    [questions, answers]
  )

  const handleRefresh = () => {
    setSeed((prev) => prev + 37)
    setAnswers({})
    setOpen(true)
  }

  const handleCopyCheatSheet = async () => {
    const core = items.filter((i) => i.importance >= 4)
    const md = buildTimelineCheatSheetMarkdown(core.length > 0 ? core : items)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownloadCheatSheet = () => {
    const core = items.filter((i) => i.importance >= 4)
    const md = buildTimelineCheatSheetMarkdown(core.length > 0 ? core : items)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `史纲高频年份速查表_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const surfaceCls = isCinema
    ? 'bg-slate-900/90 border-amber-500/30 text-slate-100'
    : 'bg-amber-50/70 dark:bg-slate-800/80 border-amber-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100'

  const subtleBtnCls = isCinema
    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
    : 'border-amber-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-amber-100/60 dark:hover:bg-slate-800'

  return (
    <div className={`rounded-2xl border overflow-hidden transition-colors ${surfaceCls}`}>
      <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Target className={`w-4 h-4 shrink-0 ${isCinema ? 'text-amber-400' : 'text-amber-600'}`} />
          <span className="text-xs font-extrabold">史纲时间线速测 & 高频年份速查</span>
          {evaluation.answered > 0 && (
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              {evaluation.correct}/{evaluation.total}（{evaluation.accuracy}%）
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${subtleBtnCls}`}
          >
            <RefreshCw className="w-3 h-3" />
            换一批
          </button>
          <button
            type="button"
            onClick={handleCopyCheatSheet}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${subtleBtnCls}`}
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制速查'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCheatSheet}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${subtleBtnCls}`}
          >
            <Download className="w-3 h-3" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
              isCinema
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-amber-600 text-white hover:bg-amber-700'
            }`}
          >
            史纲 5 题速测
            {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className={`px-3.5 pb-3.5 pt-2.5 border-t space-y-3 ${
            isCinema ? 'border-slate-800 bg-slate-950/70' : 'border-amber-200/70 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70'
          }`}
        >
          {evaluation.answered === evaluation.total && evaluation.total > 0 && (
            <div className="rounded-xl p-2.5 border border-emerald-200/70 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-800 dark:text-emerald-200">
                本轮完成：答对 {evaluation.correct}/{evaluation.total} 题（正确率 {evaluation.accuracy}%）
              </span>
              {evaluation.weakEras.length > 0 && (
                <span className="text-[11px] text-amber-700 dark:text-amber-300">
                  薄弱时期：{evaluation.weakEras.map((w) => `${ERA_LABEL_MAP[w.era] || w.era}(${w.wrongCount}错)`).join('、')}
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            {questions.map((q, qIdx) => {
              const picked = answers[q.id]
              const isAnswered = typeof picked === 'number'
              const isCorrect = picked === q.correctIndex

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3 space-y-2 ${
                    isCinema
                      ? 'border-slate-800 bg-slate-900/80'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold leading-relaxed">
                      <span className="text-amber-600 dark:text-amber-400 mr-1 font-mono">Q{qIdx + 1}.</span>
                      {q.prompt}
                    </div>
                    {isAnswered && (
                      <button
                        type="button"
                        onClick={() => onJumpToYear?.(q.year)}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 shrink-0 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        {q.year}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = picked === oIdx
                      const rightOpt = oIdx === q.correctIndex
                      let optCls = isCinema
                        ? 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-amber-500/50'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400'
                      if (isAnswered) {
                        if (rightOpt) {
                          optCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                        } else if (chosen && !isCorrect) {
                          optCls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer ${optCls}`}
                        >
                          <span className="font-mono font-bold shrink-0">{String.fromCharCode(65 + oIdx)}.</span>
                          <span className="line-clamp-2">{opt}</span>
                        </button>
                      )
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`text-[11px] leading-relaxed flex items-start gap-1.5 pt-1 ${
                        isCorrect ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
