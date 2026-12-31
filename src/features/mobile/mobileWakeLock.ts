export type WakeLockPhase = 'unsupported' | 'idle' | 'active' | 'error'

export interface WakeLockBannerMeta {
  phase: WakeLockPhase
  label: string
  hint: string
  canToggle: boolean
}

export type WakeLockEvent = 'acquire_ok' | 'acquire_fail' | 'release' | 'unsupported'

export function isWakeLockSupported(
  nav?: { wakeLock?: { request?: unknown } } | null,
): boolean {
  const target =
    nav === undefined
      ? typeof navigator !== 'undefined'
        ? (navigator as unknown as { wakeLock?: { request?: unknown } })
        : null
      : nav
  return Boolean(target && target.wakeLock && typeof target.wakeLock.request === 'function')
}

export function reduceWakeLockPhase(
  current: WakeLockPhase,
  event: WakeLockEvent,
): WakeLockPhase {
  if (event === 'unsupported') return 'unsupported'
  if (current === 'unsupported') return 'unsupported'
  if (event === 'acquire_ok') return 'active'
  if (event === 'acquire_fail') return 'error'
  return 'idle'
}

export function getWakeLockBannerMeta(phase: WakeLockPhase): WakeLockBannerMeta {
  if (phase === 'unsupported') {
    return {
      phase,
      label: '设备不支持常亮',
      hint: '当前浏览器未开放屏幕常亮接口，可在系统设置中调长锁屏时间',
      canToggle: false,
    }
  }
  if (phase === 'active') {
    return {
      phase,
      label: '屏幕常亮已开启',
      hint: '专注计时期间保持亮屏不休眠，点击可随时关闭',
      canToggle: true,
    }
  }
  if (phase === 'error') {
    return {
      phase,
      label: '常亮启动失败',
      hint: '可能处于低电量或后台限制状态，点击可重试',
      canToggle: true,
    }
  }
  return {
    phase,
    label: '专注屏幕常亮',
    hint: '开启后番茄计时期间屏幕不会自动熄灭',
    canToggle: true,
  }
}

export function shouldAutoReacquireWakeLock(
  wasWanted: boolean,
  visibilityState: string,
): boolean {
  return Boolean(wasWanted) && visibilityState === 'visible'
}
