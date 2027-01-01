/**
 * 长按触发阈值调节胶囊
 * 在灵敏/标准/防误触三档长按延时档位循环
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
