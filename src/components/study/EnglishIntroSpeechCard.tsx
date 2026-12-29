import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Copy, Download, Mic2, XCircle } from 'lucide-react'
import {
  SPEECH_PACE_WPM,
  analyzeEnglishIntroSpeech,
  buildEnglishIntroSpeechMarkdown,
  type SpeechPaceMode,
} from '../../features/study/englishIntroSpeech'

interface EnglishIntroSpeechCardProps {
  scriptText: string
}

export default function EnglishIntroSpeechCard({ scriptText }: EnglishIntroSpeechCardProps) {
  const [pace, setPace] = useState<SpeechPaceMode>('standard')
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () => analyzeEnglishIntroSpeech(scriptText, pace),
    [scriptText, pace]
  )

  const badgeCls =
    report.durationStatus === 'ideal'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : report.durationStatus === 'long'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : 'bg-amber-50 text-amber-700 border-amber-200'

  const statusText =
    report.durationStatus === 'ideal'
      ? '黄金时长'
      : report.durationStatus === 'long'
      ? '偏长预警'
      : report.durationStatus === 'short'
      ? '偏短提示'
      : '待输入'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildEnglishIntroSpeechMarkdown(scriptText, report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildEnglishIntroSpeechMarkdown(scriptText, report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `复试英语自我介绍评估_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-indigo-200/80 dark:border-indigo-900/50 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Mic2 className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            复试口语语速时长与结构评分
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeCls}`}>
            {statusText} · {report.durationLabel}
          </span>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            结构 {report.structureScore} 分
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['slow', 'standard', 'fast'] as SpeechPaceMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setPace(mode)}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer ${
                pace === mode
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {SPEECH_PACE_WPM[mode].wpm} WPM
            </button>
          ))}
          <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] font-semibold cursor-pointer">
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button type="button" onClick={handleDownload} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-[10px] font-bold cursor-pointer">
            <Download className="w-3 h-3" />
            导出
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {report.sections.map((s) => (
          <span
            key={s.key}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] border ${
              s.matched
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
            }`}
          >
            {s.matched ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
            {s.label}
          </span>
        ))}
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400">
        {report.wordCount} 词 · {report.suggestions[0]}
      </div>
    </div>
  )
}
