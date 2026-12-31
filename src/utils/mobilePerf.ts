export type MobilePerfTier = 'low' | 'balanced' | 'high'

export interface MobilePerfSignals {
  hardwareConcurrency?: number
  deviceMemory?: number
  saveData?: boolean
  prefersReducedMotion?: boolean
}

export interface RafScheduler {
  request: (cb: FrameRequestCallback) => number
  cancel: (id: number) => void
}

/**
 * 依据设备硬件并发度、内存、省流策略与减弱动画偏好判定移动端渲染档位
 */
export function resolveMobilePerfTier(opts: MobilePerfSignals = {}): MobilePerfTier {
  if (opts.saveData || opts.prefersReducedMotion) {
    return 'low'
  }

  const cores = typeof opts.hardwareConcurrency === 'number' && Number.isFinite(opts.hardwareConcurrency)
    ? opts.hardwareConcurrency
    : undefined
  const mem = typeof opts.deviceMemory === 'number' && Number.isFinite(opts.deviceMemory)
    ? opts.deviceMemory
    : undefined

  if ((cores !== undefined && cores <= 4) || (mem !== undefined && mem <= 3)) {
    return 'low'
  }

  if ((cores !== undefined && cores >= 8) && (mem === undefined || mem >= 6)) {
    return 'high'
  }

  if (mem !== undefined && mem >= 8 && (cores === undefined || cores >= 6)) {
    return 'high'
  }

  return 'balanced'
}

/**
 * 低端或省流/减弱动效档位下关闭重度背景模糊以保障 60fps 滚动流畅度
 */
export function shouldDisableHeavyBlur(tier: MobilePerfTier): boolean {
  return tier === 'low'
}

const defaultRafScheduler: RafScheduler = {
  request: (cb) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      return window.requestAnimationFrame(cb)
    }
    return setTimeout(() => cb(Date.now()), 16) as unknown as number
  },
  cancel: (id) => {
    if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(id)
      return
    }
    clearTimeout(id as unknown as ReturnType<typeof setTimeout>)
  },
}

/**
 * 将高频滚动/触摸回调合并至每个动画帧执行一次，仅保留最新参数并支持主动取消
 */
export function createRafThrottle<T extends (...args: any[]) => void>(
  fn: T,
  scheduler: RafScheduler = defaultRafScheduler
): T & { cancel: () => void } {
  let frameId: number | null = null
  let latestArgs: Parameters<T> | null = null

  const throttled = ((...args: Parameters<T>) => {
    latestArgs = args
    if (frameId !== null) return
    frameId = scheduler.request(() => {
      frameId = null
      const argsToRun = latestArgs
      latestArgs = null
      if (argsToRun) {
        fn(...argsToRun)
      }
    })
  }) as T & { cancel: () => void }

  throttled.cancel = () => {
    if (frameId !== null) {
      scheduler.cancel(frameId)
      frameId = null
    }
    latestArgs = null
  }

  return throttled
}
