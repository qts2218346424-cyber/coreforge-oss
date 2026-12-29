import { useEffect, useMemo, useState } from 'react'
import { History, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { computeLineDiff, type NoteSnapshot } from '../../utils/noteSnapshotStore'

interface NoteSnapshotDrawerProps {
  open: boolean
  notePath: string
  currentContent: string
  snapshots: NoteSnapshot[]
  onClose: () => void
  onCreateSnapshot: () => void
  onRestoreSnapshot: (snap: NoteSnapshot) => void
  onClearSnapshots: () => void
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const REASON_LABEL: Record<NoteSnapshot['reason'], string> = {
  save: '自动保存',
  manual: '手动快照',
  'pre-restore': '恢复前备份',
}

export default function NoteSnapshotDrawer({
  open,
  notePath,
  currentContent,
  snapshots,
  onClose,
  onCreateSnapshot,
  onRestoreSnapshot,
  onClearSnapshots,
}: NoteSnapshotDrawerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setSelectedId(snapshots[0]?.id ?? null)
  }, [open, snapshots])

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

  const activeSnap = useMemo(
    () => snapshots.find(s => s.id === selectedId) ?? snapshots[0] ?? null,
    [snapshots, selectedId]
  )

  const diff = useMemo(
    () => (activeSnap ? computeLineDiff(activeSnap.content, currentContent) : null),
    [activeSnap, currentContent]
  )

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-slate-950/35 backdrop-blur-[2px] p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="笔记本地版本快照与对比"
    >
      <div
        className="w-full max-w-3xl max-h-[82vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <History className="w-4 h-4 text-accent-orange shrink-0" />
              <span>版本快照与差异对比（{snapshots.length}）</span>
            </h3>
            <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{notePath}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onCreateSnapshot}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              手动快照
            </button>
            {snapshots.length > 0 && (
              <button
                type="button"
                onClick={onClearSnapshots}
                title="清空本篇本地快照"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭版本快照"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
          <div className="w-full sm:w-56 border-b sm:border-b-0 sm:border-r border-slate-100 overflow-y-auto p-2 space-y-1 max-h-40 sm:max-h-none">
            {snapshots.length > 0 ? snapshots.map(snap => (
              <button
                key={snap.id}
                type="button"
                onClick={() => setSelectedId(snap.id)}
                className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
                  activeSnap?.id === snap.id
                    ? 'bg-orange-50 border border-orange-200 text-slate-900'
                    : 'border border-transparent hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                  <span>{REASON_LABEL[snap.reason]}</span>
                  <span className="font-mono text-[10px] text-slate-400">{snap.wordCount}字</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">{formatTime(snap.savedAt)}</div>
              </button>
            )) : (
              <p className="px-2 py-8 text-center text-xs text-slate-400 leading-relaxed">
                暂无本地快照<br />点击右上角「手动快照」或保存笔记自动记录
              </p>
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col min-h-0">
            {activeSnap && diff ? (
              <>
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-slate-100 text-xs">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-emerald-700 font-semibold">+{diff.added} 行</span>
                    <span className="text-rose-600 font-semibold">-{diff.removed} 行</span>
                    <span className="text-slate-400">（快照 → 当前）</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreSnapshot(activeSnap)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-orange text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    恢复此版本
                  </button>
                </div>
                <div className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-5 bg-slate-50/40">
                  {diff.truncated && (
                    <p className="mb-2 text-[10px] text-amber-700 bg-amber-50 px-2 py-1 rounded">
                      文本较长，仅展示前 260 行差异（恢复时仍完整还原全文）。
                    </p>
                  )}
                  {diff.lines.map((line, idx) => (
                    <div
                      key={idx}
                      className={`px-2 whitespace-pre-wrap break-all ${
                        line.type === 'add'
                          ? 'bg-emerald-50 text-emerald-900'
                          : line.type === 'remove'
                            ? 'bg-rose-50 text-rose-800 line-through decoration-rose-400/60'
                            : 'text-slate-600'
                      }`}
                    >
                      <span className="inline-block w-4 select-none opacity-60">
                        {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                      </span>
                      {line.text || ' '}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-400">
                选择左侧历史版本即可查看行级差异对比
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
