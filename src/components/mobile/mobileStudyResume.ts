import type { HandoutStudyRecord } from '../../utils/handoutMemory'

export interface MobileStudyResumeInput {
  recentHandout: HandoutStudyRecord | null
  dueCount: number
  weakCount: number
  now?: number
}

export interface MobileStudyResumeModel {
  hasRecent: boolean
  badgeLabel: string
  title: string
  subtitle: string
  ctaLabel: string
  dueCount: number
  weakCount: number
  dueLabel: string
  weakLabel: string
}

const DEFAULT_MAX_TITLE = 20

export function truncateResumeTitle(raw: string, maxLen = DEFAULT_MAX_TITLE): string {
  const clean = (raw || '').trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`
}

export function formatResumeRelativeTime(ts: number, now = Date.now()): string {
  const diffMin = Math.max(0, Math.floor((now - ts) / 60000))
  if (diffMin < 1) return '刚刚阅读'
  if (diffMin < 60) return `${diffMin} 分钟前`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr} 小时前`
  return `${Math.floor(diffHr / 24)} 天前`
}

export function buildMobileStudyResumeModel(
  input: MobileStudyResumeInput,
): MobileStudyResumeModel {
  const dueCount = Math.max(0, Math.floor(input.dueCount || 0))
  const weakCount = Math.max(0, Math.floor(input.weakCount || 0))
  const now = input.now ?? Date.now()

  if (!input.recentHandout) {
    return {
      hasRecent: false,
      badgeLabel: '今日启程',
      title: '开始第一篇高频讲义',
      subtitle: '打开即自动记录进度与遗忘复习排期',
      ctaLabel: '立即开始',
      dueCount,
      weakCount,
      dueLabel: dueCount > 0 ? `待复习 ${dueCount}` : '暂无待复习',
      weakLabel: weakCount > 0 ? `薄弱考点 ${weakCount}` : '薄弱巩固',
    }
  }

  return {
    hasRecent: true,
    badgeLabel: input.recentHandout.subject || '继续研学',
    title: truncateResumeTitle(input.recentHandout.title),
    subtitle: `${formatResumeRelativeTime(input.recentHandout.lastReadAt, now)} · 已读 ${Math.max(1, input.recentHandout.readCount)} 次`,
    ctaLabel: '一键续学',
    dueCount,
    weakCount,
    dueLabel: `待复习 ${dueCount}`,
    weakLabel: `薄弱考点 ${weakCount}`,
  }
}
