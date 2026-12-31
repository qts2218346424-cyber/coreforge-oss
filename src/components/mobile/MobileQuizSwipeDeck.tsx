import { useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { evaluateQuizSwipe, type QuizSwipeDirection } from '../../features/mobile/quizSwipeGesture'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileQuizSwipeDeckProps {
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
  disabled?: boolean
  children: ReactNode
}

function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('pre, code, table, .katex-display, input, textarea, select, [data-no-swipe="true"]'))
}

/**
 * 移动端刷题左右轻扫切题手势容器：
 * 自动避开公式/代码/表格等可横滑元素，触发时提供方向浮标与轻震反馈。
 */
export default function MobileQuizSwipeDeck({
  canPrev,
  canNext,
  onPrev,
  onNext,
  disabled = false,
  children,
}: MobileQuizSwipeDeckProps) {
  const startRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const [offsetPx, setOffsetPx] = useState(0)
  const [armedDir, setArmedDir] = useState<QuizSwipeDirection>('none')
  const [swiping, setSwiping] = useState(false)

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (disabled || e.touches.length !== 1) return
    if (shouldIgnoreSwipeTarget(e.target)) return
    const touch = e.touches[0]
    if (!touch) return
    startRef.current = { x: touch.clientX, y: touch.clientY, t: performance.now() }
    setSwiping(true)
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!startRef.current || disabled) return
    const touch = e.touches[0]
    if (!touch) return
    const evalRes = evaluateQuizSwipe({
      deltaX: touch.clientX - startRef.current.x,
      deltaY: touch.clientY - startRef.current.y,
      elapsedMs: performance.now() - startRef.current.t,
      canPrev,
      canNext,
    })
    setOffsetPx(evalRes.visualOffsetPx)
    setArmedDir(evalRes.armed ? evalRes.direction : 'none')
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = startRef.current
    startRef.current = null
    setSwiping(false)
    setOffsetPx(0)
    setArmedDir('none')
    if (!start || disabled) return

    const touch = e.changedTouches[0]
    if (!touch) return
    const evalRes = evaluateQuizSwipe({
      deltaX: touch.clientX - start.x,
      deltaY: touch.clientY - start.y,
      elapsedMs: performance.now() - start.t,
      canPrev,
      canNext,
    })
    if (evalRes.armed && evalRes.direction === 'next' && canNext) {
      triggerSafeHaptic('light', true)
      onNext()
    } else if (evalRes.armed && evalRes.direction === 'prev' && canPrev) {
      triggerSafeHaptic('light', true)
      onPrev()
    }
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        startRef.current = null
        setSwiping(false)
        setOffsetPx(0)
        setArmedDir('none')
      }}
      className="relative"
    >
      {armedDir === 'prev' && (
        <div className="pointer-events-none fixed left-3 top-1/2 z-30 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md md:hidden">
          <ChevronLeft className="h-3.5 w-3.5" />
          上一题
        </div>
      )}
      {armedDir === 'next' && (
        <div className="pointer-events-none fixed right-3 top-1/2 z-30 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md md:hidden">
          下一题
          <ChevronRight className="h-3.5 w-3.5" />
        </div>
      )}
      <div
        style={{
          transform: offsetPx !== 0 ? `translate3d(${offsetPx}px, 0, 0)` : undefined,
          transition: swiping ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  )
}
