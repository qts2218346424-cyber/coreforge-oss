import { Sparkles } from 'lucide-react'
import { MOBILE_CHAT_QUICK_PROMPTS } from '../../features/mobile/mobileChatPrompts'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileChatQuickPromptsProps {
  onPickPrompt: (promptText: string) => void
}

/**
 * 移动端 AI 伴学单手快捷提问横滑胶囊条
 */
export default function MobileChatQuickPrompts({ onPickPrompt }: MobileChatQuickPromptsProps) {
  return (
    <div
      aria-label="移动端快捷提问"
      className="fixed inset-x-3 bottom-[calc(var(--cf-mobile-bottom-offset,4.25rem)+0.5rem)] z-20 md:hidden"
    >
      <div className="cf-mobile-scroll-x flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-md backdrop-blur-xl dark:border-white/12 dark:bg-[#171b24]/92">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        {MOBILE_CHAT_QUICK_PROMPTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              triggerSafeHaptic('light', true)
              onPickPrompt(item.text)
            }}
            className="min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl border border-slate-200/80 bg-slate-50 px-3 text-xs font-semibold text-slate-700 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
