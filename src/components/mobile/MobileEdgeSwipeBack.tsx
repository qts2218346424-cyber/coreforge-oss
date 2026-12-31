import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import {
  evaluateEdgeSwipeBack,
  isEdgeSwipeRouteAllowed,
} from '../../features/mobile/mobileEdgeSwipeBack'

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

export default function MobileEdgeSwipeBack() {
  const location = useLocation()
  const navigate = useNavigate()
  const [progress, setProgress] = useState(0)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const allowed = isEdgeSwipeRouteAllowed(location.pathname)

  useEffect(() => {
    if (!allowed) {
      setProgress(0)
      return
    }

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || isEditableTarget(e.target)) {
        startRef.current = null
        return
      }
      const t = e.touches[0]
      if (t.clientX <= 28) {
        startRef.current = { x: t.clientX, y: t.clientY }
      } else {
        startRef.current = null
      }
    }

    const onMove = (e: TouchEvent) => {
      const start = startRef.current
      if (!start || e.touches.length !== 1) return
      const t = e.touches[0]
      const evalRes = evaluateEdgeSwipeBack({
        startX: start.x,
        startY: start.y,
        currentX: t.clientX,
        currentY: t.clientY,
      })
      setProgress(evalRes.eligible ? evalRes.progress : 0)
    }

    const onEnd = (e: TouchEvent) => {
      const start = startRef.current
      startRef.current = null
      if (!start) {
        setProgress(0)
        return
      }
      const t = e.changedTouches[0]
      if (t) {
        const evalRes = evaluateEdgeSwipeBack({
          startX: start.x,
          startY: start.y,
          currentX: t.clientX,
          currentY: t.clientY,
        })
        if (evalRes.shouldTrigger) {
          navigate(-1)
        }
      }
      setProgress(0)
    }

    const onCancel = () => {
      startRef.current = null
      setProgress(0)
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onCancel, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onCancel)
    }
  }, [allowed, navigate])

  if (!allowed || progress <= 0.08) return null

  return (
    <div
      aria-hidden="true"
      className="md:hidden pointer-events-none fixed left-0 top-1/2 -translate-y-1/2 z-[120]"
      style={{
        transform: `translate(${Math.round(progress * 20) - 6}px, -50%)`,
        opacity: Math.min(1, progress * 1.15),
      }}
    >
      <div
        className={`w-10 h-10 rounded-full shadow-lg border flex items-center justify-center transition-colors ${
          progress >= 1
            ? 'bg-indigo-600 border-indigo-500 text-white'
            : 'bg-white/95 border-slate-200 text-slate-700'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </div>
    </div>
  )
}
