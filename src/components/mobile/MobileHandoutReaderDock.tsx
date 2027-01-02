import { ArrowUp, Eye, EyeOff, List, Palette, Sparkles, Type } from 'lucide-react'
import {
  formatPaperThemeLabel,
  formatReaderFontLabel,
  type DockFontSize,
  type DockPaperTheme,
} from './mobileReaderDockLogic'

export interface MobileHandoutReaderDockProps {
  progressPct: number
  showToc: boolean
  fontSize: DockFontSize
  paperTheme: DockPaperTheme
  clozeMode: boolean
  aiPanelOpen: boolean
  isDark?: boolean
  onToggleToc: () => void
  onCycleFontSize: () => void
  onCyclePaperTheme: () => void
  onToggleCloze: () => void
  onToggleAi: () => void
  onScrollTop?: () => void
}

export default function MobileHandoutReaderDock({
  progressPct,
  showToc,
  fontSize,
  paperTheme,
  clozeMode,
  aiPanelOpen,
  isDark = false,
  onToggleToc,
  onCycleFontSize,
  onCyclePaperTheme,
  onToggleCloze,
  onToggleAi,
  onScrollTop,
}: MobileHandoutReaderDockProps) {
  const safePct = Math.max(0, Math.min(100, Math.round(progressPct)))
  const baseBtn = `cf-pressable min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium cursor-pointer transition-colors`
  const inactiveCls = isDark
    ? 'text-slate-300 hover:bg-white/10'
    : 'text-slate-600 hover:bg-slate-900/5'
  const activeCls = isDark
    ? 'bg-cyan-500/20 text-cyan-200'
    : 'bg-slate-900 text-white'

  return (
    <div
      role="toolbar"
      aria-label="移动端讲义沉浸阅读工具坞"
      className={`md:hidden relative cf-gpu-layer cf-safe-bottom border-t shrink-0 ${
        isDark
          ? 'bg-zinc-950/96 border-white/10'
          : 'cf-mobile-surface border-slate-200/85'
      }`}
    >
      {/* 滚动超过 15% 时提供单手一键回顶轻圆钮 */}
      {onScrollTop && safePct >= 15 && (
        <button
          type="button"
          onClick={onScrollTop}
          aria-label={`回到讲义顶部，当前进度 ${safePct}%`}
          className={`cf-pressable absolute -top-12 right-3 h-9 px-2.5 rounded-full border shadow-md inline-flex items-center gap-1 text-[11px] font-mono font-semibold cursor-pointer ${
            isDark
              ? 'bg-zinc-900/95 border-white/15 text-slate-100'
              : 'bg-white/95 border-slate-200 text-slate-800'
          }`}
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>{safePct}%</span>
        </button>
      )}

      {/* 顶部 2px 实时阅读进度条 */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-full ${isDark ? 'bg-white/10' : 'bg-slate-200/80'}`}
      >
        <div
          className="h-full bg-indigo-500 transition-[width] duration-150 ease-out"
          style={{ width: `${safePct}%` }}
        />
      </div>

      <div className="px-1.5 pt-1 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={onToggleToc}
          className={`${baseBtn} ${showToc ? activeCls : inactiveCls}`}
          aria-pressed={showToc}
          aria-label="切换目录"
        >
          <List className="w-4 h-4" />
          <span>目录</span>
        </button>

        <button
          type="button"
          onClick={onCycleFontSize}
          className={`${baseBtn} ${inactiveCls}`}
          aria-label={`切换字号，当前${formatReaderFontLabel(fontSize)}`}
        >
          <Type className="w-4 h-4" />
          <span>{formatReaderFontLabel(fontSize)}</span>
        </button>

        <button
          type="button"
          onClick={onCyclePaperTheme}
          className={`${baseBtn} ${inactiveCls}`}
          aria-label={`切换阅读底色，当前${formatPaperThemeLabel(paperTheme)}`}
        >
          <Palette className="w-4 h-4" />
          <span>{formatPaperThemeLabel(paperTheme)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleCloze}
          className={`${baseBtn} ${clozeMode ? activeCls : inactiveCls}`}
          aria-pressed={clozeMode}
          aria-label="切换核心词挖空自测"
        >
          {clozeMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>挖空</span>
        </button>

        <button
          type="button"
          onClick={onToggleAi}
          className={`${baseBtn} ${
            aiPanelOpen
              ? 'bg-indigo-600 text-white'
              : isDark
                ? 'text-indigo-300 hover:bg-indigo-500/15'
                : 'text-indigo-600 hover:bg-indigo-50'
          }`}
          aria-pressed={aiPanelOpen}
          aria-label="打开 AI 伴学解析"
        >
          <Sparkles className="w-4 h-4" />
          <span>问 AI</span>
        </button>
      </div>
    </div>
  )
}
