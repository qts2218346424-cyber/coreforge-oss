import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarClock, Flame } from 'lucide-react'
import {
  getDueReviewHandoutIds,
  getRecentHandouts,
  HANDOUT_MEMORY_EVENT,
  type HandoutStudyRecord,
} from '../../utils/handoutMemory'
import { buildMobileStudyResumeModel } from './mobileStudyResume'

export interface MobileStudyResumeBarProps {
  userKey: string
  weakCount?: number
  onResume: (recentId: string | null) => void
  onOpenDueReview?: (firstDueId: string | null) => void
  onOpenWeak?: () => void
}

export default function MobileStudyResumeBar({
  userKey,
  weakCount = 0,
  onResume,
  onOpenDueReview,
  onOpenWeak,
}: MobileStudyResumeBarProps) {
  const [recentRecords, setRecentRecords] = useState<HandoutStudyRecord[]>(() =>
    getRecentHandouts(userKey),
  )
  const [dueIds, setDueIds] = useState<Set<string>>(() => getDueReviewHandoutIds(userKey))

  useEffect(() => {
    const sync = () => {
      setRecentRecords(getRecentHandouts(userKey))
      setDueIds(getDueReviewHandoutIds(userKey))
    }
    sync()
    window.addEventListener(HANDOUT_MEMORY_EVENT, sync)
    return () => window.removeEventListener(HANDOUT_MEMORY_EVENT, sync)
  }, [userKey])

  const recentHandout = recentRecords[0] ?? null
  const firstDueId = useMemo(() => {
    for (const id of dueIds) return id
    return null
  }, [dueIds])

  const model = useMemo(
    () =>
      buildMobileStudyResumeModel({
        recentHandout,
        dueCount: dueIds.size,
        weakCount,
      }),
    [recentHandout, dueIds.size, weakCount],
  )

  return (
    <section
      aria-label="移动端继续学习快捷条"
      className="md:hidden cf-mobile-surface cf-gpu-layer rounded-2xl border border-slate-200/85 dark:border-white/10 p-3 shadow-xs space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1 flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 shrink-0">
                {model.badgeLabel}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {model.subtitle}
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {model.title}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onResume(recentHandout?.id ?? null)}
          className="cf-pressable min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap shadow-xs"
        >
          <span>{model.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {(model.dueCount > 0 || model.weakCount > 0) && (
        <div className="flex items-center gap-2 cf-mobile-scroll-x pt-0.5">
          {model.dueCount > 0 && (
            <button
              type="button"
              onClick={() => onOpenDueReview?.(firstDueId)}
              className="cf-pressable min-h-[34px] px-2.5 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>{model.dueLabel}</span>
            </button>
          )}
          {model.weakCount > 0 && (
            <button
              type="button"
              onClick={() => onOpenWeak?.()}
              className="cf-pressable min-h-[34px] px-2.5 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{model.weakLabel}</span>
            </button>
          )}
        </div>
      )}
    </section>
  )
}
