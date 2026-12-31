import { useEffect } from 'react'
import {
  buildMobileViewportCssVars,
  computeMobileViewportMetrics,
} from '../features/mobile/mobileViewportMetrics'

/**
 * 全局动态视口与软键盘占位 CSS 变量同步 Hook：
 * 持续维护 `:root` 上的 `--cf-vvh`、`--cf-kb-inset`、`--cf-kb-open` 与 `data-cf-keyboard-open`
 */
export function useMobileViewportMetrics(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return
    const root = document.documentElement

    const sync = () => {
      const vv = window.visualViewport
      const metrics = computeMobileViewportMetrics({
        innerHeight: window.innerHeight,
        visualViewportHeight: vv?.height,
        visualViewportOffsetTop: vv?.offsetTop,
      })
      const vars = buildMobileViewportCssVars(metrics)
      for (const [key, value] of Object.entries(vars)) {
        root.style.setProperty(key, value)
      }
      root.dataset.cfKeyboardOpen = metrics.isKeyboardOpen ? 'true' : 'false'
    }

    sync()
    window.addEventListener('resize', sync)
    window.addEventListener('orientationchange', sync)
    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', sync)
      vv.addEventListener('scroll', sync)
    }

    return () => {
      window.removeEventListener('resize', sync)
      window.removeEventListener('orientationchange', sync)
      if (vv) {
        vv.removeEventListener('resize', sync)
        vv.removeEventListener('scroll', sync)
      }
    }
  }, [])
}
