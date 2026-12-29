import { useMemo, useState } from 'react'
import { BookOpenCheck, Check, ChevronDown, ChevronUp, Copy, Download, Search } from 'lucide-react'
import {
  KAOYAN_VOCAB_ROOTS,
  buildVocabRootsMarkdown,
  filterVocabRoots,
  type AffixKind,
} from '../../features/study/vocabRootCatalog'

export default function VocabRootsCard() {
  const [expanded, setExpanded] = useState(false)
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<'all' | AffixKind>('all')
  const [copied, setCopied] = useState(false)

  const items = useMemo(() => filterVocabRoots(query, kind), [query, kind])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildVocabRootsMarkdown(items))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildVocabRootsMarkdown(items)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `考研英语词根词缀速查_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl border border-indigo-200/70 dark:border-indigo-900/50 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpenCheck className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            考研高频词根词缀速查库（{KAOYAN_VOCAB_ROOTS.length} 组）
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制卡'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            导出 MD
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
          >
            {expanded ? '收起' : '展开速查'}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜词根、中文义或派生词（如 inspect）..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div className="flex items-center gap-1">
              {([['all', '全部'], ['root', '词根'], ['prefix', '前缀']] as const).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    kind === k
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {items.length === 0 ? (
            <div className="text-xs text-slate-400 text-center py-6">未找到匹配的词根或派生词</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-xs text-indigo-600 dark:text-indigo-400">
                      {item.affix}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {item.kind === 'prefix' ? '前缀' : '词根'} · {item.meaning}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {item.examples.map((ex) => (
                      <div key={ex.word} className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        <strong className="font-mono text-slate-800 dark:text-slate-100">{ex.word}</strong>{' '}
                        <span className="text-slate-500">{ex.gloss}</span>
                        <div className="text-[10px] text-slate-400">{ex.breakdown}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
