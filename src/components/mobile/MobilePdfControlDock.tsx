import { useState } from 'react'
import { Bookmark, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import {
  clampPdfPage,
  computePdfReadingProgress,
  stepPdfZoom,
} from '../../features/mobile/mobilePdfControls'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobilePdfControlDockProps {
  currentPage?: number
  totalPages?: number
  zoomPct?: number
  bookmarkCount?: number
  onPageChange?: (page: number) => void
  onZoomChange?: (zoomPct: number) => void
  onOpenBookmarks?: () => void
}

/**
 * 移动端真题原卷吸底单手工具条（翻页 / 缩放 / 书签抽屉）
 */
export default function MobilePdfControlDock({
  currentPage,
  totalPages = 1,
  zoomPct,
  bookmarkCount = 0,
  onPageChange,
  onZoomChange,
  onOpenBookmarks,
}: MobilePdfControlDockProps) {
  const [innerPage, setInnerPage] = useState(1)
  const [innerZoom, setInnerZoom] = useState(100)

  const page = currentPage ?? innerPage
  const zoom = zoomPct ?? innerZoom
  const progress = computePdfReadingProgress(page, totalPages)

  const setPage = (next: number) => {
    const clamped = clampPdfPage(next, totalPages)
    triggerSafeHaptic('light', true)
    if (onPageChange) onPageChange(clamped)
    else setInnerPage(clamped)
  }

  const setZoom = (next: number) => {
    const clamped = stepPdfZoom(zoom, next - zoom)
    triggerSafeHaptic('light', true)
    if (onZoomChange) onZoomChange(clamped)
    else setInnerZoom(clamped)
  }

  return (
    <div
      aria-label="移动端原卷控制条"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] z-30 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/85 bg-white/92 p-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#151822]/92 md:hidden"
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          aria-label="上一页"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 disabled:opacity-35 dark:bg-white/10 dark:text-zinc-200"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-[68px] text-center text-[11px] font-bold text-slate-700 tabular-nums dark:text-zinc-200">
          {progress.percent}%
        </span>
        <button
          type="button"
          onClick={() => setPage(page + 1)}
          disabled={totalPages > 1 && page >= totalPages}
          aria-label="下一页"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 disabled:opacity-35 dark:bg-white/10 dark:text-zinc-200"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setZoom(zoom - 15)}
          aria-label="缩小原卷"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 dark:bg-white/10 dark:text-zinc-200"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(100)}
          className="min-h-[40px] min-w-[42px] cursor-pointer rounded-xl px-1 text-[11px] font-bold text-slate-700 tabular-nums dark:text-zinc-200"
        >
          {zoom}%
        </button>
        <button
          type="button"
          onClick={() => setZoom(zoom + 15)}
          aria-label="放大原卷"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 dark:bg-white/10 dark:text-zinc-200"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      {onOpenBookmarks && (
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            onOpenBookmarks()
          }}
          aria-label="打开页码书签"
          className="inline-flex h-10 min-h-[40px] cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white active:scale-95 dark:bg-indigo-600"
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span className="tabular-nums">{bookmarkCount}</span>
        </button>
      )}
    </div>
  )
}
