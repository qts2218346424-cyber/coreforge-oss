import { useMemo } from 'react'
import {
  aggregateFileTree,
  type FileExtFilter,
  type TreeNodeLite,
} from '../utils/fileTreeAggregation'

interface FileTreeTypeSummaryBarProps {
  tree: TreeNodeLite[]
  activeExt: FileExtFilter
  onSelectExt: (ext: FileExtFilter) => void
}

export default function FileTreeTypeSummaryBar({
  tree,
  activeExt,
  onSelectExt,
}: FileTreeTypeSummaryBarProps) {
  const agg = useMemo(() => aggregateFileTree(tree), [tree])

  const chips: Array<{ key: FileExtFilter; label: string; count: number }> = [
    { key: 'all', label: '全部', count: agg.totalFiles },
    { key: 'md', label: 'MD', count: agg.byExt.md },
    { key: 'pdf', label: 'PDF', count: agg.byExt.pdf },
    { key: 'html', label: '课件', count: agg.byExt.html },
  ]

  return (
    <div className="px-2.5 py-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-cream-200/70">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => onSelectExt(c.key)}
          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
            activeExt === c.key
              ? 'bg-accent-orange text-white'
              : 'bg-cream-100 text-warm-600 hover:bg-cream-200'
          }`}
        >
          {c.label} {c.count}
        </button>
      ))}
    </div>
  )
}
