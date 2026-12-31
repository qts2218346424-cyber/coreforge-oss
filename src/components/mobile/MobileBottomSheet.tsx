import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { X } from 'lucide-react'
import {
  computeBackdropOpacity,
  computeSheetDragOffset,
  shouldDismissBottomSheet,
} from '../../features/mobile/bottomSheetPhysics'
import {
  MOBILE_FOCUSABLE_SELECTOR,
  computeNextFocusIndex,
} from '../../features/mobile/mobileA11yFocus'

export interface MobileBottomSheetProps {
  open: boolean
  onClose: () => void
  title?: string
  headerExtra?: ReactNode
  isDark?: boolean
  maxHeightClass?: string
  closeLabel?: string
  children: ReactNode
}

/**
 * 原生 App 级响应式底部手势抽屉：
 * - 移动端（< md）：底部滑出，支持顶部抓手跟手下拉与轻扫关闭，自动适配底部安全区
 * - 桌面端（>= md）：居中圆角弹窗
 */
export default function MobileBottomSheet({
  open,
  onClose,
  title,
  headerExtra,
  isDark = false,
  maxHeightClass = 'max-h-[84dvh]',
  closeLabel = '关闭菜单',
  children,
}: MobileBottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const dragStartYRef = useRef<number | null>(null)
  const lastYRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const velocityRef = useRef<number>(0)

  const [dragOffsetY, setDragOffsetY] = useState(0)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!open) {
      setDragOffsetY(0)
      setDragging(false)
      return
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(MOBILE_FOCUSABLE_SELECTOR),
        )
        if (focusables.length === 0) return
        const currentIdx = focusables.indexOf(document.activeElement as HTMLElement)
        const nextIdx = computeNextFocusIndex(currentIdx, focusables.length, e.shiftKey)
        if (nextIdx >= 0 && focusables[nextIdx]) {
          e.preventDefault()
          focusables[nextIdx].focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (!touch) return
    dragStartYRef.current = touch.clientY
    lastYRef.current = touch.clientY
    lastTimeRef.current = performance.now()
    velocityRef.current = 0
    setDragging(true)
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return
    const touch = e.touches[0]
    if (!touch) return
    const now = performance.now()
    const dt = Math.max(1, now - lastTimeRef.current)
    velocityRef.current = (touch.clientY - lastYRef.current) / dt
    lastYRef.current = touch.clientY
    lastTimeRef.current = now

    const rawDelta = touch.clientY - dragStartYRef.current
    setDragOffsetY(computeSheetDragOffset(rawDelta))
  }

  const handleTouchEnd = () => {
    if (dragStartYRef.current === null) return
    const height = sheetRef.current?.getBoundingClientRect().height || 480
    const shouldClose = shouldDismissBottomSheet({
      offsetY: dragOffsetY,
      velocityPxPerMs: velocityRef.current,
      sheetHeight: height,
    })
    dragStartYRef.current = null
    setDragging(false)
    if (shouldClose) {
      setDragOffsetY(0)
      onClose()
    } else {
      setDragOffsetY(0)
    }
  }

  const backdropAlpha = computeBackdropOpacity(dragOffsetY, 520, 0.45)

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end md:items-center md:justify-center md:p-6 backdrop-blur-xs modal-backdrop-contain transition-colors"
      style={{ backgroundColor: `rgba(2, 6, 23, ${backdropAlpha})` }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || '底部抽屉'}
    >
      <div
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: dragOffsetY !== 0 ? `translate3d(0, ${dragOffsetY}px, 0)` : undefined,
          transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`w-full md:max-w-2xl rounded-t-3xl md:rounded-3xl shadow-xl md:shadow-2xl border-t md:border ${maxHeightClass} flex flex-col animate-sheet-up overflow-hidden pb-[env(safe-area-inset-bottom,0px)] md:pb-0 ${
          isDark
            ? 'bg-[#111318] border-white/12 text-zinc-100'
            : 'bg-white border-slate-200/80 text-slate-900'
        }`}
      >
        {/* 顶部手势拖拽手柄与标题栏（移动端支持下滑关闭） */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="shrink-0 touch-none select-none"
        >
          <div className="flex justify-center pt-2.5 pb-1 md:hidden">
            <div className={`w-10 h-1 rounded-full ${isDark ? 'bg-zinc-600' : 'bg-slate-300'}`} />
          </div>
          {(title || headerExtra) && (
            <div
              className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 ${
                isDark ? 'border-white/10' : 'border-slate-100'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {title && (
                  <span className={`text-sm font-extrabold truncate ${isDark ? 'text-zinc-100' : 'text-slate-900'}`}>
                    {title}
                  </span>
                )}
                {headerExtra}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className={`h-9 w-9 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full active:scale-95 cursor-pointer shrink-0 ${
                  isDark
                    ? 'bg-white/10 text-zinc-300 hover:text-white'
                    : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {children}
      </div>
    </div>
  )
}
