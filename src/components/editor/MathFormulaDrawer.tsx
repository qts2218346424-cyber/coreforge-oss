import { useMemo, useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, Copy, Plus, Search, Sigma, X } from 'lucide-react'
import {
  auditMarkdownFormulas,
  filterFormulaSnippets,
} from '../../utils/mathFormulaAudit'

interface MathFormulaDrawerProps {
  open: boolean
  content: string
  onClose: () => void
  onInsertLatex: (snippet: string) => void
}

const CATEGORIES = ['全部', '高等数学', '线性代数', '概率统计', '计算机 408']

export default function MathFormulaDrawer({
  open,
  content,
  onClose,
  onInsertLatex,
}: MathFormulaDrawerProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const report = useMemo(() => auditMarkdownFormulas(content), [content])
  const snippets = useMemo(() => filterFormulaSnippets(query, category), [query, category])

  if (!open) return null

  const handleCopy = async (id: string, latex: string) => {
    try {
      await navigator.clipboard.writeText(latex)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1400)
    } catch {
      // 忽略剪贴板异常
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-[70] w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sigma className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            数学公式校验与速查
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold tabular-nums">
              共 {report.totalCount} 处（行内 {report.inlineCount} / 块级 {report.blockCount}）
            </span>
            {report.isClean ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                语法正常
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {report.issues.length} 处异常
              </span>
            )}
          </div>
          {report.issues.length > 0 && (
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {report.issues.map((issue, idx) => (
                <div key={idx} className="text-[11px] text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 rounded-lg px-2 py-1">
                  <strong>L{issue.line}</strong>：{issue.message}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索公式名称或 LaTeX 关键词..."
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
        </div>

        <div className="space-y-2">
          {snippets.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-700 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">{s.title}</div>
                  <div className="text-[10px] text-slate-400">{s.category} · {s.description}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(s.id, s.latex)}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 cursor-pointer"
                    title="复制 LaTeX"
                  >
                    {copiedId === s.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onInsertLatex(`\n${s.latex}\n`)}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    插入
                  </button>
                </div>
              </div>
              <pre className="text-[10px] font-mono bg-slate-50 dark:bg-slate-950 rounded-lg p-1.5 overflow-x-auto text-slate-600 dark:text-slate-300">
                {s.latex}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
