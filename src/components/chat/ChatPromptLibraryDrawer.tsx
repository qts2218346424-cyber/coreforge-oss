import { useMemo, useState } from 'react'
import { Search, Send, Sparkles, X } from 'lucide-react'
import {
  filterPromptTemplates,
  renderPromptTemplate,
} from '../../features/chat/chatPromptLibrary'

interface ChatPromptLibraryDrawerProps {
  open: boolean
  onClose: () => void
  onApplyPrompt: (rendered: string) => void
}

const CATEGORIES = ['全部', '通用学习', '计算机 408', '考研数学', '考研英语', '考研政治', '复试备考']

export default function ChatPromptLibraryDrawer({
  open,
  onClose,
  onApplyPrompt,
}: ChatPromptLibraryDrawerProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [selectedId, setSelectedId] = useState('feynman_explain')
  const [values, setValues] = useState<Record<string, string>>({})

  const list = useMemo(() => filterPromptTemplates(query, category), [query, category])
  const active = useMemo(
    () => list.find((t) => t.id === selectedId) || list[0] || null,
    [list, selectedId]
  )
  const rendered = useMemo(
    () => (active ? renderPromptTemplate(active.template, values) : ''),
    [active, values]
  )

  if (!open) return null

  return (
    <div className="fixed inset-y-0 right-0 z-[70] w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            AI 导师 Prompt 模板库
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索提示词模板..."
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {list.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setSelectedId(t.id); setValues({}) }}
              className={`w-full text-left px-3 py-2 rounded-xl border text-xs cursor-pointer ${
                active?.id === t.id
                  ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 font-bold'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div>{t.title}</div>
              <div className="text-[10px] text-slate-400 font-normal">{t.category}</div>
            </button>
          ))}
        </div>

        {active && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2.5">
            {active.variables.map((v) => (
              <label key={v.key} className="block space-y-1 text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{v.label}</span>
                <input
                  type="text"
                  value={values[v.key] || ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [v.key]: e.target.value }))}
                  placeholder={v.placeholder}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </label>
            ))}
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-slate-500">实时预览</div>
              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 text-[11px] leading-relaxed whitespace-pre-wrap">
                {rendered}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          disabled={!rendered}
          onClick={() => onApplyPrompt(rendered)}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          一键填入对话输入框
        </button>
      </div>
    </div>
  )
}
