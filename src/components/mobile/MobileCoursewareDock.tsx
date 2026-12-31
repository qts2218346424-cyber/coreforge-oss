import { BookOpen, Maximize2, Minimize2, RotateCcw, X } from 'lucide-react'

export interface MobileCoursewareDockProps {
  isFullscreen: boolean
  showGuide: boolean
  isDark?: boolean
  onReload: () => void
  onToggleGuide: () => void
  onToggleFullscreen: () => void
  onClose: () => void
}

export default function MobileCoursewareDock({
  isFullscreen,
  showGuide,
  isDark = false,
  onReload,
  onToggleGuide,
  onToggleFullscreen,
  onClose,
}: MobileCoursewareDockProps) {
  const baseBtn = `min-h-[40px] flex-1 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer active:scale-95`
  const neutralBtn = isDark
    ? 'bg-white/10 text-slate-200 hover:bg-white/15'
    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'

  return (
    <div
      className={`md:hidden shrink-0 border-t px-2.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center gap-1.5 ${
        isDark
          ? 'bg-[#111216]/95 border-white/10'
          : 'bg-white/95 border-slate-200/90'
      }`}
      role="toolbar"
      aria-label="移动端课件快捷底栏"
    >
      <button type="button" onClick={onReload} className={`${baseBtn} ${neutralBtn}`}>
        <RotateCcw className="w-3.5 h-3.5" />
        <span>重载</span>
      </button>

      <button
        type="button"
        aria-pressed={showGuide}
        onClick={onToggleGuide}
        className={`${baseBtn} ${
          showGuide ? 'bg-indigo-600 text-white' : neutralBtn
        }`}
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>要点</span>
      </button>

      <button type="button" onClick={onToggleFullscreen} className={`${baseBtn} ${neutralBtn}`}>
        {isFullscreen ? (
          <Minimize2 className="w-3.5 h-3.5" />
        ) : (
          <Maximize2 className="w-3.5 h-3.5" />
        )}
        <span>{isFullscreen ? '还原' : '全屏'}</span>
      </button>

      <button
        type="button"
        onClick={onClose}
        className={`${baseBtn} ${
          isDark
            ? 'bg-rose-500/20 text-rose-200'
            : 'bg-rose-50 text-rose-700'
        }`}
      >
        <X className="w-3.5 h-3.5" />
        <span>关闭</span>
      </button>
    </div>
  )
}
