import { useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, X } from 'lucide-react'
import { summarizeDueDeckMobile } from '../../features/mobile/flashcardSwipeRating'

export interface MobileFlashcardSwipeHintProps {
  cards: ReadonlyArray<{
    nextReviewAt?: string | number | null
    nextReview?: string | number | null
    dueAt?: string | number | null
  }>
}

/**
 * 移动端闪卡单手手势与待复习进度导引条
 */
export default function MobileFlashcardSwipeHint({ cards }: MobileFlashcardSwipeHintProps) {
  const [hidden, setHidden] = useState(false)
  if (hidden) return null

  const summary = summarizeDueDeckMobile(cards)

  return (
    <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-200 md:hidden">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-center gap-1.5 font-bold">
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{summary.statusLabel}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] opacity-80">
          <span className="inline-flex items-center gap-0.5">
            <ArrowLeft className="h-3 w-3" /> 重来
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-0.5">
            记住 <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="收起手势提示"
        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-indigo-100 dark:hover:bg-white/10"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
