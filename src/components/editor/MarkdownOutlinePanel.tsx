import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, ListTree, Search, X } from 'lucide-react'
import {
  buildOutlineMarkdownSummary,
  type MarkdownHeadingItem,
} from '../../utils/markdownOutline'

interface MarkdownOutlinePanelProps {
  open: boolean
  items: MarkdownHeadingItem[]
  onClose: () => void
  onJumpToHeading: (item: MarkdownHeadingItem) => void
}

export default function MarkdownOutlinePanel({
  open,
  items,
  onClose,
  onJumpToHeading,
}: MarkdownOutlinePanelProps) {
  const [query, setQuery] = useState('')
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(i => i.text.toLowerCase().includes(q))
  }, [items, query])

  if (!open) return null

  const minLevel = items.length ? Math.min(...items.map(i => i.level)) : 1

  const handleCopyOutline = async () => {
    const text = buildOutlineMarkdownSummary(items)
    if (!text) return
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const ta = document.createElement('textarea')
        ta.value = text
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

  return (
    <div
      className="fixed inset-0 z-[110] flex justify-end bg-slate-950/20 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="笔记大纲目录"
    >
      <aside
        className="w-72 sm:w-80 max-w-[90vw] h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <ListTree className="w-4 h-4 text-accent-orange" />
            大纲目录（{items.length}）
          </span>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => void handleCopyOutline()}
                title={copied ? '已复制目录' : '复制缩进 Markdown 目录'}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-2xs font-medium cursor-pointer transition-colors ${
                  copied
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? '已复制' : '复制'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭大纲目录"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-3 py-2 border-b border-slate-100">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Escape' && query) {
                  e.stopPropagation()
                  setQuery('')
                }
              }}
              placeholder="筛选标题…"
              className="flex-1 min-w-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {filtered.length > 0 ? filtered.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpToHeading(item)}
              style={{ paddingLeft: `${8 + Math.max(0, item.level - minLevel) * 12}px` }}
              className="w-full flex items-center justify-between gap-2 pr-2 py-1.5 rounded-lg text-left text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span className={`truncate ${item.level === 1 ? 'font-bold' : item.level === 2 ? 'font-semibold' : 'font-normal'}`}>
                {item.text}
              </span>
              <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                {item.sectionWords}字
              </span>
            </button>
          )) : (
            <p className="px-3 py-10 text-center text-xs text-slate-400 leading-relaxed">
              {items.length ? '未找到匹配的标题' : '当前笔记暂无 H1–H4 标题\n使用 # / ## / ### 添加章节'}
            </p>
          )}
        </div>
      </aside>
    </div>
  )
}
