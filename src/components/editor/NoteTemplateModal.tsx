import { useEffect, useMemo, useState } from 'react'
import { LayoutTemplate, Table2, X } from 'lucide-react'
import { generateMarkdownTable, KAOYAN_NOTE_TEMPLATES } from '../../utils/noteTemplates'

interface NoteTemplateModalProps {
  open: boolean
  onClose: () => void
  onInsertMarkdown: (markdown: string, mode: 'cursor' | 'append') => void
}

export default function NoteTemplateModal({
  open,
  onClose,
  onInsertMarkdown,
}: NoteTemplateModalProps) {
  const [tab, setTab] = useState<'templates' | 'table'>('templates')
  const [selectedTplId, setSelectedTplId] = useState(KAOYAN_NOTE_TEMPLATES[0].id)
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [headers, setHeaders] = useState<string[]>(['指标', '说明', '备注'])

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

  const activeTpl = useMemo(
    () => KAOYAN_NOTE_TEMPLATES.find(t => t.id === selectedTplId) ?? KAOYAN_NOTE_TEMPLATES[0],
    [selectedTplId]
  )

  const tablePreview = useMemo(
    () => generateMarkdownTable(rows, cols, headers),
    [rows, cols, headers]
  )

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-slate-950/35 backdrop-blur-[2px] p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="考研笔记模板与表格生成器"
    >
      <div
        className="w-full max-w-2xl max-h-[82vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('templates')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                tab === 'templates' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              考研模板库
            </button>
            <button
              type="button"
              onClick={() => setTab('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                tab === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              表格生成器
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭模板与表格弹窗"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === 'templates' ? (
          <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
            <div className="w-full sm:w-52 border-b sm:border-b-0 sm:border-r border-slate-100 overflow-y-auto p-2 space-y-1 max-h-40 sm:max-h-none">
              {KAOYAN_NOTE_TEMPLATES.map(tpl => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTplId(tpl.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
                    activeTpl.id === tpl.id
                      ? 'bg-orange-50 border border-orange-200 text-slate-900'
                      : 'border border-transparent hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <div className="text-xs font-semibold">{tpl.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{tpl.subject}</div>
                </button>
              ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col min-h-0">
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-[11px] text-slate-500">
                {activeTpl.description}
              </div>
              <pre className="flex-1 overflow-auto p-4 text-[11px] font-mono leading-5 text-slate-700 whitespace-pre-wrap">
                {activeTpl.content}
              </pre>
              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => { onInsertMarkdown(activeTpl.content, 'append'); onClose() }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                >
                  追加到末尾
                </button>
                <button
                  type="button"
                  onClick={() => { onInsertMarkdown(activeTpl.content, 'cursor'); onClose() }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-orange text-white hover:opacity-90 cursor-pointer"
                >
                  光标处插入
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col p-4 space-y-3 overflow-y-auto">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                数据行数
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={rows}
                  onChange={e => setRows(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-accent-orange"
                />
              </label>
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                列数
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={cols}
                  onChange={e => setCols(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                  className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-accent-orange"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: cols }, (_, idx) => (
                <input
                  key={idx}
                  value={headers[idx] ?? ''}
                  onChange={e => {
                    const next = [...headers]
                    next[idx] = e.target.value
                    setHeaders(next)
                  }}
                  placeholder={`列 ${idx + 1} 表头`}
                  className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-[11px] outline-none focus:border-accent-orange"
                />
              ))}
            </div>
            <pre className="flex-1 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-mono leading-5 text-slate-700 whitespace-pre">
              {tablePreview}
            </pre>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => { onInsertMarkdown(tablePreview, 'append'); onClose() }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
              >
                追加到末尾
              </button>
              <button
                type="button"
                onClick={() => { onInsertMarkdown(tablePreview, 'cursor'); onClose() }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-orange text-white hover:opacity-90 cursor-pointer"
              >
                插入表格
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
