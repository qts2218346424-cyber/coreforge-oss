export const MOBILE_SHORTCUT_USAGE_KEY = 'cf_mobile_shortcut_usage_v1'

export interface MobileAppShortcut {
  id: string
  label: string
  path: string
  hint: string
}

export type ShortcutUsageMap = Record<string, number>

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const DEFAULT_MOBILE_APP_SHORTCUTS: readonly MobileAppShortcut[] = [
  { id: 'quiz', label: '开始刷题', path: '/quiz', hint: '真题与题库' },
  { id: 'editor', label: '写笔记', path: '/editor', hint: '知识库编辑' },
  { id: 'pomodoro', label: '番茄专注', path: '/pomodoro', hint: '沉浸计时' },
  { id: 'retest', label: '错题重练', path: '/retest', hint: '薄弱巩固' },
  { id: 'chat', label: 'AI 伴学', path: '/chat', hint: '答疑辅导' },
  { id: 'graph', label: '知识图谱', path: '/graph', hint: '双链总览' },
]

function safeCount(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0
}

export function rankMobileShortcuts(
  shortcuts: readonly MobileAppShortcut[],
  usage: ShortcutUsageMap,
): MobileAppShortcut[] {
  return shortcuts
    .map((item, idx) => ({ item, idx, count: safeCount(usage[item.id]) }))
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.idx - b.idx))
    .map((entry) => entry.item)
}

export function recordShortcutHit(
  usage: ShortcutUsageMap,
  id: string,
): ShortcutUsageMap {
  const cleanId = String(id ?? '').trim()
  if (!cleanId) return { ...usage }
  return {
    ...usage,
    [cleanId]: safeCount(usage[cleanId]) + 1,
  }
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadShortcutUsage(storage?: StorageLike | null): ShortcutUsageMap {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return {}
  try {
    const raw = target.getItem(MOBILE_SHORTCUT_USAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: ShortcutUsageMap = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const n = safeCount(v)
      if (n > 0) out[k] = n
    }
    return out
  } catch {
    return {}
  }
}

export function saveShortcutUsage(
  usage: ShortcutUsageMap,
  storage?: StorageLike | null,
): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage
  if (!target) return false
  try {
    target.setItem(MOBILE_SHORTCUT_USAGE_KEY, JSON.stringify(usage))
    return true
  } catch {
    return false
  }
}
