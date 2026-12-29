import { useEffect, useState } from 'react'
import { BarChart3, Check, Copy, Network, Unlink, X } from 'lucide-react'
import {
  buildGraphAnalyticsMarkdown,
  type GraphAnalyticsReport,
} from '../../features/study/graphAnalytics'

interface GraphAnalyticsModalProps {
  open: boolean
  report: GraphAnalyticsReport
  onClose: () => void
  onFocusNode: (label: string) => void
}

export default function GraphAnalyticsModal({
  open,
  report,
  onClose,
  onFocusNode,
}: GraphAnalyticsModalProps) {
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

  if (!open) return null

  const handleCopy = async () => {
    const md = buildGraphAnalyticsMarkdown(report)
    try {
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

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="知识图谱健康度诊断"
    >
      <div
        className="w-full max-w-2xl max-h-[82vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="flex items-center gap-1.5 text-sm font-bold">
            <BarChart3 className="w-4 h-4 text-sky-500" />
            知识图谱健康度与拓扑诊断
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                copied
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制' : '复制报告'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭图谱诊断"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">节点总数</div>
              <div className="text-lg font-bold tabular-nums mt-0.5">{report.totalNodes}</div>
            </div>
            <div className="rounded-xl bg-sky-50 dark:bg-sky-950/50 p-3">
              <div className="text-[11px] text-sky-600 dark:text-sky-300">去重双链</div>
              <div className="text-lg font-bold text-sky-700 dark:text-sky-200 tabular-nums mt-0.5">{report.totalEdges}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 p-3">
              <div className="text-[11px] text-indigo-600 dark:text-indigo-300">平均度数 / 分量</div>
              <div className="text-lg font-bold text-indigo-700 dark:text-indigo-200 tabular-nums mt-0.5">
                {report.avgDegree} <span className="text-xs font-normal">/ {report.connectedComponents}组</span>
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 p-3">
              <div className="text-[11px] text-amber-600 dark:text-amber-300">孤立节点</div>
              <div className="text-lg font-bold text-amber-700 dark:text-amber-200 tabular-nums mt-0.5">{report.orphanCount}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <Network className="w-3.5 h-3.5 text-sky-500" />
                核心枢纽 Top 10（点击定位）
              </div>
              {report.topHubs.length > 0 ? (
                <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                  {report.topHubs.map((hub, idx) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => { onFocusNode(hub.label); onClose() }}
                      className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-500/10 text-left cursor-pointer"
                    >
                      <span className="truncate">
                        <span className="font-mono text-slate-400 mr-1.5">{idx + 1}.</span>
                        {hub.label}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 shrink-0">
                        {hub.degree} 链
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 py-4 text-center">暂无双链连接</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <Unlink className="w-3.5 h-3.5 text-amber-500" />
                待连接孤立节点（{report.orphanCount}）
              </div>
              {report.orphanNodes.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
                  {report.orphanNodes.slice(0, 40).map(node => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => { onFocusNode(node.label); onClose() }}
                      className="px-2 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 text-[11px] truncate max-w-full cursor-pointer"
                    >
                      {node.label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-emerald-600 dark:text-emerald-300 py-4 text-center">
                  太棒了，所有知识点均已联网！
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
