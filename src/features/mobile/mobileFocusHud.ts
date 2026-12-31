/**
 * 移动端番茄专注微缩 HUD 格式化与环形进度计算引擎（纯函数）
 */

export function formatFocusClock(secondsLeft: number): {
  minutes: string
  seconds: string
  display: string
} {
  const safe = Number.isFinite(secondsLeft) ? Math.max(0, Math.floor(secondsLeft)) : 0
  const m = Math.floor(safe / 60)
  const s = safe % 60
  const minutes = String(m).padStart(2, '0')
  const seconds = String(s).padStart(2, '0')
  return { minutes, seconds, display: `${minutes}:${seconds}` }
}

export function computeFocusRingMetrics(input: {
  timeLeft: number
  totalDuration: number
  radius?: number
}): {
  progressPct: number
  circumference: number
  strokeDashoffset: number
} {
  const total = Number.isFinite(input.totalDuration) && input.totalDuration > 0 ? input.totalDuration : 1
  const left = Number.isFinite(input.timeLeft) ? Math.max(0, Math.min(total, input.timeLeft)) : 0
  const radius = Number.isFinite(input.radius) && input.radius! > 0 ? input.radius! : 18
  const ratio = Math.max(0, Math.min(1, (total - left) / total))
  const circumference = Math.round(2 * Math.PI * radius * 100) / 100
  const strokeDashoffset = Math.round(circumference * (1 - ratio) * 100) / 100
  return {
    progressPct: Math.round(ratio * 100),
    circumference,
    strokeDashoffset,
  }
}

export function resolveFocusModeTheme(mode: string): {
  label: string
  accentClass: string
  badgeClass: string
} {
  if (mode === 'shortBreak') {
    return {
      label: '短休放松',
      accentClass: 'stroke-emerald-500 dark:stroke-emerald-400',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    }
  }
  if (mode === 'longBreak') {
    return {
      label: '长休恢复',
      accentClass: 'stroke-sky-500 dark:stroke-sky-400',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    }
  }
  return {
    label: '深度专注',
    accentClass: 'stroke-rose-500 dark:stroke-rose-400',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  }
}
