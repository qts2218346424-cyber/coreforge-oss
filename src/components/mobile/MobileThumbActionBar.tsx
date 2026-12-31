import { useEffect, useState } from 'react'
import { computeThumbDockLayout } from '../../features/mobile/thumbActionDock'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileThumbActionItem {
  id: string
  label: string
  onClick: () => void
  primary?: boolean
  active?: boolean
  disabled?: boolean
}

export interface MobileThumbActionBarProps {
  actions: ReadonlyArray<MobileThumbActionItem>
  hasBottomNav?: boolean
}

/**
 * 移动端单手拇指舒适区悬浮毛玻璃操作胶囊
 */
export default function MobileThumbActionBar({
  actions,
  hasBottomNav = true,
}: MobileThumbActionBarProps) {
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  useEffect(() => {
    if (typeof document === 'undefined') return
    const sync = () => {
      setKeyboardOpen(document.documentElement.dataset.cfKeyboardOpen === 'true')
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-cf-keyboard-open'],
    })
    return () => observer.disconnect()
  }, [])

  const layout = computeThumbDockLayout({
    hasBottomNav,
    keyboardOpen,
    actionCount: actions.length,
  })
  if (!layout.visible) return null

  const gridClass =
    layout.layoutMode === 'single'
      ? 'grid-cols-1'
      : layout.layoutMode === 'split'
        ? 'grid-cols-2'
        : 'grid-cols-3'

  return (
    <div
      style={{ bottom: layout.bottomOffsetCss }}
      className="fixed inset-x-3 z-30 md:hidden"
    >
      <div
        className={`grid ${gridClass} gap-1.5 rounded-2xl border border-slate-200/85 bg-white/90 p-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#171a23]/92`}
      >
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            disabled={action.disabled}
            onClick={() => {
              triggerSafeHaptic('light', true)
              action.onClick()
            }}
            style={{ minHeight: `${layout.buttonMinHeightPx}px` }}
            className={`cursor-pointer truncate rounded-xl px-2.5 text-xs font-bold transition-all active:scale-95 disabled:opacity-45 ${
              action.primary
                ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
                : action.active
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/30'
                  : 'bg-slate-100/90 text-slate-700 dark:bg-white/8 dark:text-zinc-200'
            }`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  )
}
