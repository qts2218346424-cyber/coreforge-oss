import { useEffect, useState } from 'react'
import {
  computeMobileReadingProgress,
  formatReadingProgressLabel,
  type ReadingProgressState,
} from '../../features/mobile/mobileReadingProgress'

export default function MobileTopProgressBar() {
  const [state, setState] = useState<ReadingProgressState>({ visible: false, percent: 0 })

  useEffect(() => {
    const update = () => {
      setState(
        computeMobileReadingProgress({
          scrollY: window.scrollY || window.pageYOffset || 0,
          viewportHeight: window.innerHeight || 0,
          documentHeight: Math.max(
            document.documentElement?.scrollHeight || 0,
            document.body?.scrollHeight || 0,
          ),
        }),
      )
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  if (!state.visible) return null

  return (
    <div
      className="md:hidden fixed top-0 inset-x-0 h-[2.5px] z-[95] pointer-events-none bg-transparent"
      role="progressbar"
      aria-label={formatReadingProgressLabel(state.percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(state.percent)}
    >
      <div
        className="h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-[width] duration-100"
        style={{ width: `${state.percent}%` }}
      />
    </div>
  )
}
