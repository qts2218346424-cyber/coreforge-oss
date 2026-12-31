import { useMemo, useState } from 'react'
import { Filter, X } from 'lucide-react'
import {
  filterSettingsNavItems,
  resolveActiveSettingsNavIndex,
  type MobileSettingsNavItem,
} from '../../features/mobile/mobileSettingsGroups'

export interface MobileSettingsQuickNavProps {
  items: MobileSettingsNavItem[]
  activeId: string
  onSelect: (id: string) => void
}

export default function MobileSettingsQuickNav({
  items,
  activeId,
  onSelect,
}: MobileSettingsQuickNavProps) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [keyword, setKeyword] = useState('')

  const visibleItems = useMemo(
    () => filterSettingsNavItems(items, filterOpen ? keyword : ''),
    [items, filterOpen, keyword],
  )
  const activeIndex = resolveActiveSettingsNavIndex(items, activeId)
  const canFilter = items.length >= 3

  return (
    <div
      className="md:hidden sticky top-0 z-20 -mx-1 mb-4 px-2 py-2 rounded-2xl border border-slate-200/80 bg-white/85 backdrop-blur-md shadow-xs"
      aria-label="移动端设置快速分组导航"
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0">
          {visibleItems.map((item) => {
            const isActive = item.id === activeId || (visibleItems.length === items.length && items[activeIndex]?.id === item.id && activeId === item.id)
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(item.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                      isActive ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
          {visibleItems.length === 0 && (
            <span className="text-xs text-slate-400 px-2 py-1 whitespace-nowrap">
              无匹配分组
            </span>
          )}
        </div>

        {canFilter && (
          <button
            type="button"
            aria-label={filterOpen ? '收起设置分组筛选' : '筛选设置分组'}
            aria-expanded={filterOpen}
            onClick={() => {
              setFilterOpen((prev) => {
                if (prev) setKeyword('')
                return !prev
              })
            }}
            className={`min-h-[38px] w-[38px] shrink-0 rounded-xl inline-flex items-center justify-center border transition-colors cursor-pointer ${
              filterOpen
                ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                : 'bg-slate-50 border-slate-200/80 text-slate-500'
            }`}
          >
            {filterOpen ? <X className="w-4 h-4" /> : <Filter className="w-4 h-4" />}
          </button>
        )}
      </div>

      {canFilter && filterOpen && (
        <div className="mt-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="输入关键词快速定位分组（如：主题、API、跨端）..."
            enterKeyHint="search"
            className="w-full min-h-[38px] px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white transition-colors"
          />
        </div>
      )}
    </div>
  )
}
