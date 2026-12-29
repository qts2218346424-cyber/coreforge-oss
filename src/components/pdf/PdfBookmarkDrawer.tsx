import { useEffect, useState } from 'react'
import { Bookmark, Check, Copy, Download, Plus, Trash2, X } from 'lucide-react'
import {
  buildPdfBookmarksMarkdown,
  loadPdfDocState,
  removePdfBookmark,
  savePdfProgress,
  upsertPdfBookmark,
  type PdfDocBookmarkState,
} from '../../utils/pdfBookmarkStore'

interface PdfBookmarkDrawerProps {
  docKey: string
  docTitle: string
  open: boolean
  onClose: () => void
  onCountChange?: (count: number) => void
}

const PRESET_LABELS = ['错题页', '高频考点', '公式推导', '需复盘']

export default function PdfBookmarkDrawer({
  docKey,
  docTitle,
  open,
  onClose,
  onCountChange,
}: PdfBookmarkDrawerProps) {
  const [state, setState] = useState<PdfDocBookmarkState>(() => loadPdfDocState(docKey))
  const [pageInput, setPageInput] = useState<string>('1')
  const [totalInput, setTotalInput] = useState<string>('')
  const [labelInput, setLabelInput] = useState<string>('高频考点')
  const [noteInput, setNoteInput] = useState<string>('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const loaded = loadPdfDocState(docKey)
    setState(loaded)
    setPageInput(String(loaded.lastPage || 1))
    setTotalInput(loaded.totalPages > 0 ? String(loaded.totalPages) : '')
    onCountChange?.(loaded.bookmarks.length)
  }, [docKey, onCountChange])

  if (!open) return null

  const progressPct =
    state.totalPages > 0 ? Math.min(100, Math.round((state.lastPage / state.totalPages) * 100)) : 0

  const handleSaveProgress = () => {
    const p = Number(pageInput) || 1
    const t = totalInput.trim() ? Number(totalInput) : undefined
    const next = savePdfProgress(docKey, p, t)
    setState(next)
    setPageInput(String(next.lastPage))
    onCountChange?.(next.bookmarks.length)
  }

  const handleAddBookmark = () => {
    const p = Number(pageInput) || 1
    const next = upsertPdfBookmark(docKey, {
      page: p,
      label: labelInput,
      note: noteInput,
    })
    setState(next)
    setNoteInput('')
    onCountChange?.(next.bookmarks.length)
  }

  const handleDelete = (id: string) => {
    const next = removePdfBookmark(docKey, id)
    setState(next)
    onCountChange?.(next.bookmarks.length)
  }

  const handleCopy = async () => {
    const md = buildPdfBookmarksMarkdown(docTitle, state)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildPdfBookmarksMarkdown(docTitle, state)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `PDF书签批注_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-y-0 right-0 z-[70] w-full max-w-sm bg-white dark:bg-[#141722] border-l border-slate-200 dark:border-white/10 shadow-2xl flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Bookmark className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              页码书签与阅读进度
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{docTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
            <span>阅读进度记录</span>
            {state.totalPages > 0 && (
              <span className="font-mono text-indigo-600 dark:text-cyan-400">{progressPct}%</span>
            )}
          </div>
          {state.totalPages > 0 && (
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-cyan-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min={1}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              placeholder="当前页"
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
            />
            <input
              type="number"
              min={1}
              value={totalInput}
              onChange={(e) => setTotalInput(e.target.value)}
              placeholder="总页数"
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
            />
            <button
              type="button"
              onClick={handleSaveProgress}
              className="px-2 py-1.5 rounded-lg bg-slate-900 dark:bg-cyan-600 text-white text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              保存进度
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-3 space-y-2.5">
          <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">添加页码书签</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_LABELS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLabelInput(preset)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border cursor-pointer ${
                  labelInput === preset
                    ? 'bg-indigo-600 dark:bg-cyan-600 text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="记录该页易错点、题号或公式要点..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-900 text-xs resize-none"
          />
          <button
            type="button"
            onClick={handleAddBookmark}
            className="w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-indigo-600 dark:bg-cyan-600 text-white text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            标记第 {Number(pageInput) || 1} 页
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              已保存书签 ({state.bookmarks.length})
            </span>
          </div>
          {state.bookmarks.length === 0 ? (
            <div className="text-[11px] text-slate-400 text-center py-6 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              暂无书签，可在上方快速记录重点页码
            </div>
          ) : (
            state.bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 p-2.5 flex items-start justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-cyan-400">
                      P.{bm.page}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-cyan-500/15 text-indigo-700 dark:text-cyan-300">
                      {bm.label}
                    </span>
                  </div>
                  {bm.note && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {bm.note}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(bm.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                  title="删除书签"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-white/10 flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制' : '复制笔记'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-900 dark:bg-cyan-600 text-white text-xs font-bold hover:opacity-90 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          导出 MD
        </button>
      </div>
    </div>
  )
}
