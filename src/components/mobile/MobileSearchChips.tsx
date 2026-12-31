import { useState, useEffect, useMemo } from 'react'
import { Clock, Flame, Trash2, X } from 'lucide-react'
import {
  buildQuickSearchChips,
  loadMobileSearchHistory,
  recordSearchTerm,
  removeSearchTerm,
  saveMobileSearchHistory,
} from '../../features/mobile/mobileSearchHistory'

export interface MobileSearchChipsProps {
  onSelect: (term: string) => void
  isDark?: boolean
  visible?: boolean
}

export default function MobileSearchChips({
  onSelect,
  isDark = false,
  visible = true,
}: MobileSearchChipsProps) {
  const [history, setHistory] = useState<string[]>([])

  useEffect(() => {
    if (visible) {
      setHistory(loadMobileSearchHistory())
    }
  }, [visible])

  const chips = useMemo(() => buildQuickSearchChips(history), [history])

  if (!visible || chips.length === 0) return null

  const handleSelect = (term: string) => {
    const next = recordSearchTerm(history, term)
    setHistory(next)
    saveMobileSearchHistory(next)
    onSelect(term)
  }

  const handleRemove = (term: string) => {
    const next = removeSearchTerm(history, term)
    setHistory(next)
    saveMobileSearchHistory(next)
  }

  const handleClearAll = () => {
    setHistory([])
    saveMobileSearchHistory([])
  }

  return (
    <div
      className={`md:hidden flex items-center gap-2 px-3 py-2 border-b ${
        isDark ? 'bg-[#0f1522] border-slate-800/90' : 'bg-slate-50/70 border-slate-100'
      }`}
      aria-label="移动端快捷搜索历史与热词"
    >
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0">
        {chips.map((chip) => {
          const isHistory = chip.kind === 'history'
          return (
            <div
              key={`${chip.kind}-${chip.label}`}
              className={`inline-flex items-center rounded-full border shrink-0 transition-colors ${
                isDark
                  ? isHistory
                    ? 'bg-slate-800/90 border-slate-700 text-slate-200'
                    : 'bg-indigo-950/60 border-indigo-800/70 text-indigo-200'
                  : isHistory
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-indigo-50/90 border-indigo-200/80 text-indigo-700'
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelect(chip.label)}
                className="min-h-[36px] inline-flex items-center gap-1 pl-3 pr-2 text-xs font-medium whitespace-nowrap cursor-pointer active:scale-95 transition-transform"
              >
                {isHistory ? (
                  <Clock className="w-3 h-3 opacity-65 shrink-0" />
                ) : (
                  <Flame className="w-3 h-3 opacity-75 shrink-0" />
                )}
                <span>{chip.label}</span>
              </button>
              {isHistory && (
                <button
                  type="button"
                  onClick={() => handleRemove(chip.label)}
                  aria-label={`删除搜索历史 ${chip.label}`}
                  className="min-h-[36px] w-7 inline-flex items-center justify-center rounded-r-full opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      {history.length > 0 && (
        <button
          type="button"
          onClick={handleClearAll}
          aria-label="清空全部搜索历史"
          className={`min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-full text-2xs font-medium shrink-0 cursor-pointer transition-colors ${
            isDark
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/70'
          }`}
        >
          <Trash2 className="w-3 h-3" />
          <span>清空</span>
        </button>
      )}
    </div>
  )
}
