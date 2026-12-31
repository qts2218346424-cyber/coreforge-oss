/**
 * 移动端自习声场迷你控制条纯计算引擎
 */

export function normalizeAudioVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.5
  return Math.round(Math.max(0, Math.min(1, value)) * 100) / 100
}

export function formatAudioVolumePct(volume: number): string {
  return `${Math.round(normalizeAudioVolume(volume) * 100)}%`
}

export function toggleMuteVolume(
  currentVolume: number,
  lastNonZeroVolume: number
): { volume: number; lastNonZero: number; isMuted: boolean } {
  const cur = normalizeAudioVolume(currentVolume)
  const last = normalizeAudioVolume(lastNonZeroVolume)
  const safeRestore = last > 0 ? last : 0.6

  if (cur > 0) {
    return { volume: 0, lastNonZero: cur, isMuted: true }
  }
  return { volume: safeRestore, lastNonZero: safeRestore, isMuted: false }
}
