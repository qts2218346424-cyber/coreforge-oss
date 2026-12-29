export interface PomodoroSessionLog {
  id: string
  subject: '408' | 'math' | 'politics' | 'english'
  minutes: number
  completedAt: number
  dateKey: string
}

export interface PomodoroAnalyticsSummary {
  totalSessions: number
  totalMinutes: number
  todayMinutes: number
  weekMinutes: number
  streakDays: number
  bySubject: Record<string, number>
  last7Days: Array<{ dateKey: string; minutes: number }>
}

export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

const STORAGE_KEY = 'coreforge_pomodoro_session_logs_v1'

export function formatDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export function loadPomodoroLogs(storage?: StorageLike | null): PomodoroSessionLog[] {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) return []
  try {
    const raw = store.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is PomodoroSessionLog =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.minutes === 'number' &&
        typeof item.dateKey === 'string'
    )
  } catch {
    return []
  }
}

export function appendPomodoroLog(
  entry: Omit<PomodoroSessionLog, 'id'>,
  storage?: StorageLike | null,
  maxEntries = 200
): PomodoroSessionLog[] {
  const store = storage === undefined ? defaultStorage() : storage
  const existing = loadPomodoroLogs(store)
  const record: PomodoroSessionLog = {
    ...entry,
    id: `pomo_${entry.completedAt}_${Math.random().toString(36).slice(2, 6)}`,
    minutes: Math.max(1, Math.round(entry.minutes || 1)),
  }
  const next = [record, ...existing].slice(0, Math.max(1, maxEntries))
  try {
    store?.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  return next
}

export function clearPomodoroLogs(storage?: StorageLike | null): void {
  const store = storage === undefined ? defaultStorage() : storage
  try {
    store?.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1))
  dt.setUTCDate(dt.getUTCDate() + deltaDays)
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

export function summarizePomodoroLogs(
  logs: PomodoroSessionLog[],
  todayDateKey: string
): PomodoroAnalyticsSummary {
  const byDay = new Map<string, number>()
  const bySubject: Record<string, number> = { '408': 0, math: 0, politics: 0, english: 0 }
  let totalMinutes = 0

  for (const log of logs) {
    const mins = Math.max(0, Number(log.minutes) || 0)
    totalMinutes += mins
    byDay.set(log.dateKey, (byDay.get(log.dateKey) || 0) + mins)
    bySubject[log.subject] = (bySubject[log.subject] || 0) + mins
  }

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const dk = shiftDateKey(todayDateKey, -(6 - i))
    return { dateKey: dk, minutes: byDay.get(dk) || 0 }
  })

  const weekMinutes = last7Days.reduce((sum, d) => sum + d.minutes, 0)
  const todayMinutes = byDay.get(todayDateKey) || 0

  let streakDays = 0
  for (let i = 0; i < 365; i++) {
    const dk = shiftDateKey(todayDateKey, -i)
    if ((byDay.get(dk) || 0) > 0) streakDays++
    else break
  }

  return {
    totalSessions: logs.length,
    totalMinutes,
    todayMinutes,
    weekMinutes,
    streakDays,
    bySubject,
    last7Days,
  }
}

const SUBJECT_NAMES: Record<string, string> = {
  '408': '计算机 408',
  math: '考研数学',
  politics: '考研政治',
  english: '考研英语',
}

export function buildPomodoroLogMarkdown(
  summary: PomodoroAnalyticsSummary,
  recentLogs: PomodoroSessionLog[]
): string {
  const lines: string[] = [
    '# 番茄专注复盘统计报告',
    '',
    `- **累计完成**：${summary.totalSessions} 个番茄（${summary.totalMinutes} 分钟）`,
    `- **今日专注**：${summary.todayMinutes} 分钟`,
    `- **近 7 天专注**：${summary.weekMinutes} 分钟`,
    `- **当前连续专注**：${summary.streakDays} 天`,
    '',
    '## 学科专注时长分布',
    '| 学科 | 时长（分钟） |',
    '| :--- | :--- |',
    ...Object.entries(summary.bySubject).map(([k, v]) => `| ${SUBJECT_NAMES[k] || k} | ${v} |`),
  ]

  if (recentLogs.length > 0) {
    lines.push('', '## 最近专注记录')
    recentLogs.slice(0, 15).forEach(log => {
      lines.push(`- ${log.dateKey} · ${SUBJECT_NAMES[log.subject] || log.subject} · ${log.minutes} 分钟`)
    })
  }
  return lines.join('\n')
}
