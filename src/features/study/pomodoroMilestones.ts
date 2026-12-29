export interface FocusLogLike {
  minutes: number
  dateKey: string
  subject?: string
}

export interface PomodoroBadge {
  id: string
  title: string
  thresholdMinutes: number
  unlocked: boolean
  description: string
}

export interface PomodoroMilestoneReport {
  totalMinutes: number
  weekMinutes: number
  weeklyTargetMinutes: number
  weeklyPercent: number
  streakDays: number
  badges: PomodoroBadge[]
  unlockedCount: number
  nextBadge: { title: string; remainingMinutes: number } | null
}

const BADGE_DEFS: ReadonlyArray<{ id: string; title: string; thresholdMinutes: number; description: string }> = [
  { id: 'first_25', title: '初次启航', thresholdMinutes: 25, description: '完成首个 25 分钟番茄专注' },
  { id: 'break_100', title: '百分钟突破', thresholdMinutes: 100, description: '累计深度专注达 100 分钟' },
  { id: 'deep_300', title: '深度学习者', thresholdMinutes: 300, description: '累计深度专注达 5 小时' },
  { id: 'steady_600', title: '自律达人', thresholdMinutes: 600, description: '累计深度专注达 10 小时' },
  { id: 'sprint_1200', title: '高能冲刺', thresholdMinutes: 1200, description: '累计深度专注达 20 小时' },
  { id: 'master_2000', title: '专注大师', thresholdMinutes: 2000, description: '累计深度专注突破 2000 分钟' },
]

function addDays(baseIso: string, offset: number): string {
  const [y, m, d] = baseIso.split('-').map(Number)
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) + offset)).toISOString().slice(0, 10)
}

export function evaluatePomodoroMilestones(
  logs: readonly FocusLogLike[],
  weeklyTargetMinutes = 600,
  baseDateIso: string = new Date().toISOString().slice(0, 10)
): PomodoroMilestoneReport {
  const safeBase = baseDateIso.slice(0, 10)
  const safeTarget = Math.max(60, Math.floor(Number(weeklyTargetMinutes) || 600))
  const weekStart = addDays(safeBase, -6)

  let totalMinutes = 0
  let weekMinutes = 0
  const activeDates = new Set<string>()

  for (const log of logs || []) {
    if (!log) continue
    const mins = Math.max(0, Math.round(Number(log.minutes) || 0))
    const dk = String(log.dateKey || '').slice(0, 10)
    totalMinutes += mins
    if (dk) activeDates.add(dk)
    if (dk && dk >= weekStart && dk <= safeBase) {
      weekMinutes += mins
    }
  }

  // 从基准日（或前一天）向前回溯计算连续专注天数
  let streakDays = 0
  let cursor = activeDates.has(safeBase) ? safeBase : addDays(safeBase, -1)
  while (activeDates.has(cursor)) {
    streakDays += 1
    cursor = addDays(cursor, -1)
  }

  const weeklyPercent = Math.min(100, Math.round((weekMinutes / safeTarget) * 100))

  const badges: PomodoroBadge[] = BADGE_DEFS.map((b) => ({
    ...b,
    unlocked: totalMinutes >= b.thresholdMinutes,
  }))
  const unlockedCount = badges.filter((b) => b.unlocked).length
  const next = badges.find((b) => !b.unlocked)
  const nextBadge = next
    ? { title: next.title, remainingMinutes: Math.max(0, next.thresholdMinutes - totalMinutes) }
    : null

  return {
    totalMinutes,
    weekMinutes,
    weeklyTargetMinutes: safeTarget,
    weeklyPercent,
    streakDays,
    badges,
    unlockedCount,
    nextBadge,
  }
}

export function buildPomodoroMilestoneMarkdown(report: PomodoroMilestoneReport): string {
  const lines: string[] = [
    `# 番茄专注周目标与里程碑报告`,
    ``,
    `- **累计专注**：${report.totalMinutes} 分钟`,
    `- **近 7 天 / 周目标**：${report.weekMinutes} / ${report.weeklyTargetMinutes} 分钟（${report.weeklyPercent}%）`,
    `- **连续专注天数**：${report.streakDays} 天`,
    `- **已解锁徽章**：${report.unlockedCount} / ${report.badges.length}`,
    ``,
    `## 里程碑徽章墙`,
    ...report.badges.map(
      (b) => `- [${b.unlocked ? 'x' : ' '}] **${b.title}**（${b.thresholdMinutes}m）— ${b.description}`
    ),
    ``,
  ]
  return lines.join('\n')
}
