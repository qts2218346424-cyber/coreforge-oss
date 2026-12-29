import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Copy, Download, Link2, X, XCircle } from 'lucide-react'
import {
  auditNoteWikilinks,
  buildWikilinkAuditMarkdown,
} from '../../utils/wikilinkAudit'

interface WikilinkAuditDrawerProps {
  open: boolean
  noteTitle: string
  content: string
  knownNoteNames: string[]
  onClose: () => void
  onInsertMissingChecklist?: (md: string) => void
}

export default function WikilinkAuditDrawer({
  open,
  noteTitle,
  content,
  knownNoteNames,
  onClose,
  onInsertMissingChecklist,
}: WikilinkAuditDrawerProps) {
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () => auditNoteWikilinks(content, knownNoteNames, noteTitle),
    [content, knownNoteNames, noteTitle]
  )

  if (!open) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildWikilinkAuditMarkdown(noteTitle, report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildWikilinkAuditMarkdown(noteTitle, report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `双链健康检查_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-y-0 right-0 z-[70] w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
              双向链接健康检查
            </div>
            <div className="text-[10px] text-slate-500 truncate">{noteTitle}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 flex items-center justify-between text-xs">
          <span className="font-bold">健康度：{report.healthPercent}%</span>
          <span className="text-[11px] text-slate-500 tabular-nums">
            有效 {report.validCount} · 死链 {report.brokenCount} · 自引 {report.selfCount}
          </span>
        </div>

        {report.links.length === 0 ? (
          <div className="text-[11px] text-slate-400 text-center py-8 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
            当前笔记暂未包含 [[双向链接]]
          </div>
        ) : (
          <div className="space-y-1.5">
            {report.links.map((ref, idx) => (
              <div
                key={`${ref.target}-${ref.line}-${idx}`}
                className="rounded-xl border border-slate-200/80 dark:border-slate-700 p-2.5 flex items-start justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="font-mono font-bold truncate text-slate-800 dark:text-slate-100">
                    {ref.raw}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">第 {ref.line} 行</div>
                </div>
                {ref.status === 'valid' ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-600 shrink-0 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    有效
                  </span>
                ) : ref.status === 'self' ? (
                  <span className="text-indigo-500 shrink-0 font-semibold">自引</span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-rose-500 shrink-0 font-semibold">
                    <XCircle className="w-3.5 h-3.5" />
                    死链
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-1.5">
        {report.missingTargets.length > 0 && onInsertMissingChecklist && (
          <button
            type="button"
            onClick={() =>
              onInsertMissingChecklist(
                `\n\n## 待补建双链清单\n${report.missingTargets.map((t) => `- [ ] [[${t}]]`).join('\n')}\n`
              )
            }
            className="w-full py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
          >
            插入死链补建待办至文末
          </button>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制报告'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            导出 MD
          </button>
        </div>
      </div>
    </div>
  )
}
