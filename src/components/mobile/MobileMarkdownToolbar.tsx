import { useEffect, useState } from 'react'
import {
  MOBILE_MD_SNIPPETS,
  type MobileMarkdownSnippet,
} from '../../features/mobile/mobileMarkdownInsert'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileMarkdownToolbarProps {
  onInsert: (snippet: MobileMarkdownSnippet) => void
}

/**
 * 移动端吸底横滑 Markdown 快捷符号条（自动避让软键盘与底部导航栏）
 */
export default function MobileMarkdownToolbar({ onInsert }: MobileMarkdownToolbarProps) {
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  useEffect(() => {
    if (typeof document === 'undefined') return
    const sync = () => setKeyboardOpen(document.documentElement.dataset.cfKeyboardOpen === 'true')
    sync()
    const obs = new MutationObserver(sync)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cf-keyboard-open'] })
    return () => obs.disconnect()
  }, [])

  const bottomCss = keyboardOpen
    ? 'calc(var(--cf-kb-inset, 0px) + 0.35rem)'
    : 'calc(var(--cf-mobile-bottom-offset, 4.25rem) + 0.35rem)'

  return (
    <div
      style={{ bottom: bottomCss }}
      aria-label="移动端 Markdown 快捷符号工具条"
      className="fixed inset-x-2.5 z-30 md:hidden"
    >
      <div className="cf-mobile-scroll-x flex items-center gap-1.5 rounded-2xl border border-slate-200/85 bg-white/92 p-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#171b24]/92">
        {MOBILE_MD_SNIPPETS.map((snippet) => (
          <button
            key={snippet.id}
            type="button"
            onClick={() => {
              triggerSafeHaptic('light', true)
              onInsert(snippet)
            }}
            className="min-h-[38px] min-w-[44px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl border border-slate-200/80 bg-slate-50 px-3 font-mono text-xs font-bold text-slate-700 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
          >
            {snippet.label}
          </button>
        ))}
      </div>
    </div>
  )
}
