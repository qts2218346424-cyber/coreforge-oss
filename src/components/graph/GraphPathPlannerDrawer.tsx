import { useMemo, useState } from 'react'
import { ArrowRight, Check, Copy, Download, Route, X } from 'lucide-react'
import {
  buildLearningPathMarkdown,
  findShortestLearningPath,
  type GraphLinkLite,
  type GraphNodeLite,
} from '../../utils/graphPathPlanner'

interface GraphPathPlannerDrawerProps {
  open: boolean
  nodes: GraphNodeLite[]
  links: GraphLinkLite[]
  onClose: () => void
  onFocusNode?: (label: string) => void
}

export default function GraphPathPlannerDrawer({
  open,
  nodes,
  links,
  onClose,
  onFocusNode,
}: GraphPathPlannerDrawerProps) {
  const sortedNodes = useMemo(
    () =>
      [...(nodes || [])]
        .filter((n) => n && n.id)
        .sort((a, b) => String(a.label || a.name || a.id).localeCompare(String(b.label || b.name || b.id))),
    [nodes]
  )
  const [startId, setStartId] = useState('')
  const [endId, setEndId] = useState('')
  const [copied, setCopied] = useState(false)

  const activeStart = startId || sortedNodes[0]?.id || ''
  const activeEnd = endId || sortedNodes[1]?.id || sortedNodes[0]?.id || ''

  const result = useMemo(
    () => findShortestLearningPath(sortedNodes, links, activeStart, activeEnd),
    [sortedNodes, links, activeStart, activeEnd]
  )

  if (!open) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildLearningPathMarkdown(result))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildLearningPathMarkdown(result)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `图谱最短学习路径_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-y-0 right-0 z-[70] w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Route className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            考点最短学习路径规划
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="space-y-2 text-xs">
          <label className="block space-y-1">
            <span className="font-semibold text-slate-600 dark:text-slate-300">起点考点</span>
            <select
              value={activeStart}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {sortedNodes.slice(0, 150).map((n) => (
                <option key={n.id} value={n.id}>{n.label || n.name || n.id}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-600 dark:text-slate-300">终点考点</span>
            <select
              value={activeEnd}
              onChange={(e) => setEndId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {sortedNodes.slice(0, 150).map((n) => (
                <option key={n.id} value={n.id}>{n.label || n.name || n.id}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2">
          {!result.found ? (
            <div className="text-xs text-amber-700 dark:text-amber-300">
              两考点暂未连通（起点所在连通分量共 {result.reachableCount} 个节点）。
            </div>
          ) : (
            <>
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                已规划最短路径（共 {result.hops} 跳 · {result.path.length} 个考点）
              </div>
              <div className="space-y-1.5">
                {result.path.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onFocusNode?.(step.label)}
                    className="w-full text-left px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400 flex items-center justify-between gap-2 text-xs cursor-pointer"
                  >
                    <span className="truncate">
                      <span className="font-mono text-sky-600 mr-1.5">{idx + 1}.</span>
                      <strong>{step.label}</strong>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
        <button type="button" onClick={handleCopy} className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer">
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制' : '复制路线'}
        </button>
        <button type="button" onClick={handleDownload} className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-bold cursor-pointer">
          <Download className="w-3.5 h-3.5" />
          导出 MD
        </button>
      </div>
    </div>
  )
}
