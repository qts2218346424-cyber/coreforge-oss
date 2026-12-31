import { useRef, useState } from 'react'
import { CheckCircle2, MessageSquareHeart } from 'lucide-react'
import {
  evaluateTapGuard,
  type TapGuardState,
} from '../../features/mobile/mobileTapGuard'

type FeedbackChoice = 'smooth' | 'lag' | 'layout'

const FEEDBACK_STORAGE_KEY = 'cf_mobile_ux_feedback_v1'

const CHOICES: readonly { id: FeedbackChoice; label: string }[] = [
  { id: 'smooth', label: '体验流畅' },
  { id: 'lag', label: '偶有卡顿' },
  { id: 'layout', label: '布局待优化' },
]

export default function MobileQuickFeedbackBar() {
  const guardRef = useRef<TapGuardState>({})
  const [selected, setSelected] = useState<FeedbackChoice | null>(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY)
      if (raw === 'smooth' || raw === 'lag' || raw === 'layout') return raw
    } catch {
      // ignore storage errors
    }
    return null
  })
  const [thanks, setThanks] = useState(false)

  const handlePick = (id: FeedbackChoice) => {
    const res = evaluateTapGuard(guardRef.current, 'ux-feedback', Date.now(), 600)
    if (!res.allowed) return
    guardRef.current = res.nextState
    setSelected(id)
    setThanks(true)
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, id)
    } catch {
      // ignore storage errors
    }
    window.setTimeout(() => setThanks(false), 1800)
  }

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-xs space-y-2.5"
      aria-label="移动端体验快速反馈"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
          <MessageSquareHeart className="w-4 h-4 text-rose-500" />
          <span>手机端体验微反馈</span>
        </div>
        {thanks && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            已记录
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {CHOICES.map((c) => {
          const active = selected === c.id
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => handlePick(c.id)}
              className={`min-h-[38px] rounded-xl text-[11px] font-semibold border transition-all cursor-pointer active:scale-95 ${
                active
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
