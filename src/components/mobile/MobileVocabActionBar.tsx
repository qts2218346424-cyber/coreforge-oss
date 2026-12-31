import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  MOBILE_VOCAB_TABS,
  getNextVocabTab,
  getVocabTabProgress,
  resolveVocabTabHint,
  type MobileVocabTabKey,
} from '../../features/mobile/mobileVocabControls'

export interface MobileVocabActionBarProps {
  activeTab: MobileVocabTabKey
  onSelectTab: (tab: MobileVocabTabKey) => void
}

export default function MobileVocabActionBar({
  activeTab,
  onSelectTab,
}: MobileVocabActionBarProps) {
  const progress = getVocabTabProgress(activeTab)
  const hint = resolveVocabTabHint(activeTab)
  const prevTab = getNextVocabTab(activeTab, 'prev')
  const nextTab = getNextVocabTab(activeTab, 'next')

  return (
    <div
      className="md:hidden sticky bottom-2 z-20 mt-4 pb-[env(safe-area-inset-bottom)]"
      role="region"
      aria-label="移动端词汇模式快捷切换栏"
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white/92 backdrop-blur-xl shadow-lg p-2 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="切换到上一个词汇模式"
            onClick={() => onSelectTab(prevTab)}
            className="min-h-[40px] w-10 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0 text-center px-1">
            <div className="text-[11px] font-semibold text-slate-800 truncate">{hint}</div>
            <div className="flex items-center justify-center gap-1 mt-1" aria-hidden="true">
              {MOBILE_VOCAB_TABS.map((item, idx) => (
                <span
                  key={item.key}
                  className={`h-1 rounded-full transition-all ${
                    idx === progress.index ? 'w-4 bg-slate-900' : 'w-1.5 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="切换到下一个词汇模式"
            onClick={() => onSelectTab(nextTab)}
            className="min-h-[40px] w-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {MOBILE_VOCAB_TABS.map((item) => {
            const isActive = item.key === activeTab
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectTab(item.key)}
                className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.shortLabel}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
