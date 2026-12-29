import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Download, Layers } from 'lucide-react'
import {
  buildStudyHubMarkdown,
  buildStudyHubSummary,
  type StudyAssetLike,
} from '../../features/study/studyHubSummary'

interface StudyHubSummaryBarProps {
  handouts: StudyAssetLike[]
  coursewares: StudyAssetLike[]
  pdfs: StudyAssetLike[]
  activeSubject: string
  searchQuery: string
  onJumpTab?: (target: 'handouts' | 'coursewares' | 'pdfs') => void
}

export default function StudyHubSummaryBar({
  handouts,
  coursewares,
  pdfs,
  activeSubject,
  searchQuery,
  onJumpTab,
}: StudyHubSummaryBarProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () => buildStudyHubSummary({ handouts, coursewares, pdfs, activeSubject, searchQuery }),
    [handouts, coursewares, pdfs, activeSubject, searchQuery]
  )

  const buildPayload = () =>
    buildStudyHubMarkdown(report, {
      handouts: handouts.map((h) => String(h.title || h.name || '')).filter(Boolean),
      coursewares: coursewares.map((c) => String(c.title || c.name || '')).filter(Boolean),
      pdfs: pdfs.map((p) => String(p.name || p.title || '')).filter(Boolean),
    })

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPayload())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildPayload()
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `学习中心资料清单_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mb-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">跨模态资料全景</span>
          <button
            type="button"
            onClick={() => onJumpTab?.('handouts')}
            className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px] hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
          >
            讲义 {report.handoutCount}
          </button>
          <button
            type="button"
            onClick={() => onJumpTab?.('coursewares')}
            className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px] hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
          >
            仿真课件 {report.coursewareCount}
          </button>
          <button
            type="button"
            onClick={() => onJumpTab?.('pdfs')}
            className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px] hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
          >
            PDF {report.pdfCount}
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-bold hover:opacity-90 cursor-pointer"
          >
            分布
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-3.5 pb-3 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2">
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{report.recommendedNextAction}</p>
          {report.subjectDistribution.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {report.subjectDistribution.map((s) => (
                <span
                  key={s.subject}
                  className="px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] text-slate-700 dark:text-slate-200 tabular-nums"
                >
                  {s.subject} · <strong>{s.count}</strong>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
