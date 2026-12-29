import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Download, ListTree, Search, X } from 'lucide-react'
import {
  buildChatMarkdownTranscript,
  computeChatStats,
  extractChatOutline,
  type ChatMessageLike,
} from '../../features/ai-chat/chatExportUtils'

interface ChatOutlineDrawerProps {
  open: boolean
  messages: ChatMessageLike[]
  sessionTitle?: string
  onClose: () => void
}

export default function ChatOutlineDrawer({
  open,
  messages,
  sessionTitle,
  onClose,
}: ChatOutlineDrawerProps) {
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

  const outline = useMemo(() => extractChatOutline(messages), [messages])
  const stats = useMemo(() => computeChatStats(messages), [messages])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return outline
    return outline.filter(item => item.preview.toLowerCase().includes(q))
  }, [outline, query])

  if (!open) return null

  const buildDoc = () => buildChatMarkdownTranscript(messages, sessionTitle || 'AI 导师研学对话纪要')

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
    a.download = `AI导师研学纪要_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex justify-end bg-slate-950/30 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="会话大纲与研学纪要导出"
    >
      <aside
        className="w-80 max-w-[92vw] h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col text-slate-800 dark:text-slate-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="flex items-center gap-1.5 text-sm font-bold">
            <ListTree className="w-4 h-4 text-sky-500" />
            会话大纲与导出
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭会话大纲"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
          <span>提问 {stats.userTurns} · 回答 {stats.assistantTurns}</span>
          <span className="font-mono tabular-nums">{stats.totalChars} 字</span>
        </div>

        <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={messages.length === 0}
              onClick={() => void handleCopy()}
              className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer ${
                copied
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制纪要' : '复制 MD'}
            </button>
            <button
              type="button"
              disabled={messages.length === 0}
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              下载 .md
            </button>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="筛选提问…"
              className="flex-1 min-w-0 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.length > 0 ? filtered.map(item => (
            <div
              key={`${item.index}-${item.messageIndex}`}
              className="px-2.5 py-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-0.5"
            >
              <div className="font-medium leading-snug">
                <span className="font-mono text-slate-400 mr-1.5">{item.index}.</span>
                {item.preview}
              </div>
              <div className="text-[10px] font-mono text-slate-400">{item.wordCount} 字</div>
            </div>
          )) : (
            <p className="py-10 text-center text-xs text-slate-400">
              {outline.length ? '未找到匹配的提问' : '当前会话暂无提问记录'}
            </p>
          )}
        </div>
      </aside>
    </div>
  )
}
