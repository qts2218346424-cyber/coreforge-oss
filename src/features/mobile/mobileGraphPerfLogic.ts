/**
 * 图谱省电渲染档位胶囊
 * 在流畅/均衡/高清画质间循环并返回帧率与标签上限
 */

export interface CycleOption<T extends string = string> {
  id: T
  label: string
  badge: string
}

export function cycleNextOption<T extends string>(
  current: T,
  options: readonly CycleOption<T>[],
): CycleOption<T> {
  if (options.length === 0) {
    throw new Error('options must not be empty')
  }
  const idx = options.findIndex(opt => opt.id === current)
  if (idx === -1) return options[0]
  return options[(idx + 1) % options.length]
}

export function findOptionLabel<T extends string>(
  current: T,
  options: readonly CycleOption<T>[],
): string {
  return options.find(opt => opt.id === current)?.label ?? options[0]?.label ?? ''
}

export const DEFAULT_CYCLE_OPTIONS: readonly CycleOption<'standard' | 'focus' | 'compact'>[] = [
  { id: 'standard', label: '标准', badge: 'STD' },
  { id: 'focus', label: '专注', badge: 'FOC' },
  { id: 'compact', label: '紧凑', badge: 'CMP' },
]
