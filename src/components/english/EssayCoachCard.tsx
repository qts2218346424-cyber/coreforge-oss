import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Download, Gauge, Sparkles } from 'lucide-react'
import {
  analyzeEssayStyle,
  buildEssayCoachMarkdown,
} from '../../features/study/englishEssayCoach'

interface EssayCoachCardProps {
  essayText: string
  examType: string
  category: string
  promptTitle: string
  onInsertConnector?: (phrase: string) => void
}

export default function EssayCoachCard({
  essayText,
  examType,
  category,
  promptTitle,
  onInsertConnector,
}: EssayCoachCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () => analyzeEssayStyle(essayText, examType, category),
    [essayText, examType, category]
  )

  const examLabel = useMemo(() => {
    const typeName = examType === 'english_2' ? '英语二' : '英语一'
    const catName = (category || '').includes('small') ? '小作文' : '大作文'
    return `${typeName} · ${catName}`
  }, [examType, category])

  const progressPct = useMemo(() => {
    if (report.targetMax <= 0) return 0
    return Math.min(100, Math.round((report.wordCount / report.targetMax) * 100))
  }, [report.wordCount, report.targetMax])

  const statusMeta = useMemo(() => {
    if (report.wordStatus === 'ideal') {
      return { label: '字数达标', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70', bar: 'bg-emerald-500' }
    }
    if (report.wordStatus === 'too_long') {
      return { label: '偏长预警', cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70', bar: 'bg-amber-500' }
    }
    if (report.wordStatus === 'too_short') {
      return { label: '偏短提示', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/70', bar: 'bg-indigo-500' }
    }
    return { label: '待输入草稿', cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700', bar: 'bg-slate-300 dark:bg-slate-700' }
  }, [report.wordStatus])

  const handleCopy = async () => {
    const md = buildEssayCoachMarkdown(promptTitle, examLabel, essayText, report)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildEssayCoachMarkdown(promptTitle, examLabel, essayText, report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `英语作文自检_${examType}_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-600 text-white shrink-0">
              <Gauge className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                  考纲词数与句式丰富度自检
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
                <span className="text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-800/70">
                  风格分 {report.styleScore}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {examLabel} · 当前 <strong className="text-slate-800 dark:text-slate-200 tabular-nums">{report.wordCount}</strong> 词（建议 {report.targetMin}–{report.targetMax}） · 词汇多样性 {report.lexicalDiversity}% · 均句长 {report.avgSentenceLength} 词 · 衔接词 {report.matchedConnectors.length} 个
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制' : '复制诊断'}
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
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              {expanded ? '收起' : '展开建议'}
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusMeta.bar}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                点击一键插入推荐高分衔接词
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.recommendedConnectors.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => onInsertConnector?.(phrase)}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 cursor-pointer"
                  >
                    + {phrase}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                已命中衔接词（{report.matchedConnectors.length}）与复杂句信号（{report.complexClauseCount}）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.matchedConnectors.length > 0 ? (
                  report.matchedConnectors.map((phrase) => (
                    <span
                      key={phrase}
                      className="px-2 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                    >
                      {phrase}
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] text-slate-400">暂未检测到学术衔接词，点击左侧标签可快速插入。</span>
                )}
              </div>
            </div>
          </div>

          {report.overusedWords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
              <span className="font-bold">高频重复词预警：</span>
              {report.overusedWords.map((item) => (
                <span
                  key={item.word}
                  className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 font-mono"
                >
                  {item.word} ×{item.count}
                </span>
              ))}
            </div>
          )}

          <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            {report.suggestions.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-indigo-500 font-bold shrink-0">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
