import { useMemo } from 'react'
import { ArrowUpDown, ChevronsDownUp, ChevronsUpDown, FileText, Pin } from 'lucide-react'
import { buildMobileFileQuickChips } from '../../features/mobile/mobileFileTreeFilter'

export interface MobileFileQuickBarProps {
  pinnedPaths: string[]
  recentPaths: string[]
  selectedPath?: string
  allExpanded: boolean
  sortOrder: 'asc' | 'desc'
  onOpenFile: (path: string) => void
  onToggleExpandAll: () => void
  onToggleSort: () => void
}

export default function MobileFileQuickBar({
  pinnedPaths,
  recentPaths,
  selectedPath,
  allExpanded,
  sortOrder,
  onOpenFile,
  onToggleExpandAll,
  onToggleSort,
}: MobileFileQuickBarProps) {
  const pinnedSet = useMemo(() => new Set(pinnedPaths), [pinnedPaths])
  const chips = useMemo(
    () => buildMobileFileQuickChips(pinnedPaths, recentPaths, 6),
    [pinnedPaths, recentPaths],
  )

  return (
    <div
      className="md:hidden px-2 pb-2 flex items-center gap-1.5"
      aria-label="移动端笔记目录快捷操作栏"
    >
      <button
        type="button"
        onClick={onToggleExpandAll}
        aria-label={allExpanded ? '收起全部目录' : '展开全部目录'}
        className="min-h-[36px] w-9 rounded-lg border border-cream-200 bg-white text-warm-600 inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
      >
        {allExpanded ? (
          <ChevronsDownUp className="w-3.5 h-3.5" />
        ) : (
          <ChevronsUpDown className="w-3.5 h-3.5" />
        )}
      </button>

      <button
        type="button"
        onClick={onToggleSort}
        aria-label={sortOrder === 'asc' ? '切换为倒序' : '切换为正序'}
        className="min-h-[36px] px-2 rounded-lg border border-cream-200 bg-white text-warm-600 inline-flex items-center gap-1 text-[11px] font-medium shrink-0 cursor-pointer active:scale-95 transition-transform"
      >
        <ArrowUpDown className="w-3 h-3" />
        <span>{sortOrder === 'asc' ? '正序' : '倒序'}</span>
      </button>

      {chips.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0">
          {chips.map((chip) => {
            const isSelected = chip.path === selectedPath
            const isPinned = pinnedSet.has(chip.path)
            return (
              <button
                key={chip.path}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onOpenFile(chip.path)}
                title={chip.folderHint ? `${chip.folderHint} / ${chip.label}` : chip.label}
                className={`min-h-[36px] px-2.5 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-cream-50 border-cream-200 text-warm-700 hover:bg-white'
                }`}
              >
                {isPinned ? (
                  <Pin className="w-3 h-3 shrink-0 opacity-80" />
                ) : (
                  <FileText className="w-3 h-3 shrink-0 opacity-70" />
                )}
                <span>{chip.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
