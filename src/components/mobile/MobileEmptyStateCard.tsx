import { BookOpen, FileText, Search, Sparkles } from 'lucide-react'
import {
  getMobileEmptyPreset,
  type MobileEmptyScene,
} from '../../features/mobile/mobileEmptyStatePresets'

export interface MobileEmptyStateCardProps {
  scene: MobileEmptyScene
  title?: string
  subtitle?: string
  primaryLabel?: string
  onPrimaryAction?: () => void
}

function renderSceneIcon(scene: MobileEmptyScene) {
  if (scene === 'search') return <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
  if (scene === 'notes') return <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
  if (scene === 'flashcards') return <Sparkles className="w-5 h-5 text-amber-500" />
  return <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
}

export default function MobileEmptyStateCard({
  scene,
  title,
  subtitle,
  primaryLabel,
  onPrimaryAction,
}: MobileEmptyStateCardProps) {
  const preset = getMobileEmptyPreset(scene, { title, subtitle, primaryLabel })

  return (
    <div
      className="md:hidden rounded-2xl border border-dashed border-slate-300/90 dark:border-white/15 bg-slate-50/80 dark:bg-white/[0.03] px-5 py-6 text-center space-y-3"
      role="status"
      aria-label={preset.title}
    >
      <div className="mx-auto w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 shadow-xs flex items-center justify-center">
        {renderSceneIcon(scene)}
      </div>
      <div className="space-y-1">
        <div className="text-sm font-bold text-slate-800 dark:text-zinc-100">
          {preset.title}
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
          {preset.subtitle}
        </p>
      </div>
      {onPrimaryAction && (
        <button
          type="button"
          onClick={onPrimaryAction}
          className="w-full min-h-[42px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
        >
          {preset.primaryLabel}
        </button>
      )}
    </div>
  )
}
