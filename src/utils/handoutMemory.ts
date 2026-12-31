/**
 * 研学中心讲义学习记忆与本地调度工具
 * 按 userKey 隔离存储至 localStorage：
 * - 最近学习记录（lastReadAt / readCount）
 * - 讲义收藏集合
 * - 基于 1 天 -> 3 天 -> 7 天遗忘阶梯的讲义复习排期（nextReviewAt）
 */

export interface HandoutStudyRecord {
  id: string
  title: string
  subject: string
  domain: string
  lastReadAt: number
  readCount: number
  nextReviewAt: number
}

interface HandoutMemoryStore {
  recent: HandoutStudyRecord[]
  favorites: string[]
}

const STORAGE_PREFIX = 'coreforge_handout_memory_v1:'
export const HANDOUT_MEMORY_EVENT = 'coreforge-handout-memory-updated'

const DAY_MS = 24 * 60 * 60 * 1000
const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14]

function getStorageKey(userKey: string): string {
  return `${STORAGE_PREFIX}${userKey || 'default'}`
}

function readStore(userKey: string): HandoutMemoryStore {
  if (typeof window === 'undefined') {
    return { recent: [], favorites: [] }
  }
  try {
    const raw = localStorage.getItem(getStorageKey(userKey))
    if (!raw) return { recent: [], favorites: [] }
    const parsed = JSON.parse(raw) as Partial<HandoutMemoryStore>
    return {
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter(Boolean) : [],
    }
  } catch {
    return { recent: [], favorites: [] }
  }
}

function writeStore(userKey: string, store: HandoutMemoryStore) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getStorageKey(userKey), JSON.stringify(store))
    window.dispatchEvent(new CustomEvent(HANDOUT_MEMORY_EVENT, { detail: { userKey } }))
  } catch {
    // 忽略隐私模式或配额限制异常
  }
}

function computeNextReviewAt(readCount: number, now = Date.now()): number {
  const idx = Math.min(Math.max(0, readCount - 1), REVIEW_INTERVAL_DAYS.length - 1)
  return now + REVIEW_INTERVAL_DAYS[idx] * DAY_MS
}

/**
 * 打开讲义时记录最近学习并更新下一次建议复习时间戳
 */
export function recordHandoutVisit(
  userKey: string,
  handout: { id: string; title: string; subject: string; domain: string },
): HandoutMemoryStore {
  const store = readStore(userKey)
  const now = Date.now()
  const existing = store.recent.find(r => r.id === handout.id)
  const nextCount = (existing?.readCount ?? 0) + 1
  const updatedRecord: HandoutStudyRecord = {
    id: handout.id,
    title: handout.title,
    subject: handout.subject,
    domain: handout.domain,
    lastReadAt: now,
    readCount: nextCount,
    nextReviewAt: computeNextReviewAt(nextCount, now),
  }
  const nextRecent = [
    updatedRecord,
    ...store.recent.filter(r => r.id !== handout.id),
  ].slice(0, 30)

  const nextStore: HandoutMemoryStore = {
    ...store,
    recent: nextRecent,
  }
  writeStore(userKey, nextStore)
  return nextStore
}

/**
 * 在「即将复习」视图点击「已复习」时顺延复习周期
 */
export function markHandoutReviewed(
  userKey: string,
  handout: { id: string; title: string; subject: string; domain: string },
): HandoutMemoryStore {
  const store = readStore(userKey)
  const now = Date.now()
  const existing = store.recent.find(r => r.id === handout.id)
  const nextCount = Math.max(2, (existing?.readCount ?? 1) + 1)
  const updatedRecord: HandoutStudyRecord = {
    id: handout.id,
    title: handout.title,
    subject: handout.subject,
    domain: handout.domain,
    lastReadAt: now,
    readCount: nextCount,
    nextReviewAt: computeNextReviewAt(nextCount, now),
  }
  const nextRecent = [
    updatedRecord,
    ...store.recent.filter(r => r.id !== handout.id),
  ].slice(0, 30)

  const nextStore: HandoutMemoryStore = {
    ...store,
    recent: nextRecent,
  }
  writeStore(userKey, nextStore)
  return nextStore
}

export function getRecentHandouts(userKey: string): HandoutStudyRecord[] {
  return readStore(userKey).recent.slice().sort((a, b) => b.lastReadAt - a.lastReadAt)
}

export function getFavoriteHandoutIds(userKey: string): string[] {
  return readStore(userKey).favorites
}

export function toggleFavoriteHandout(userKey: string, handoutId: string): string[] {
  const store = readStore(userKey)
  const exists = store.favorites.includes(handoutId)
  const nextFavorites = exists
    ? store.favorites.filter(id => id !== handoutId)
    : [handoutId, ...store.favorites]
  writeStore(userKey, {
    ...store,
    favorites: nextFavorites,
  })
  return nextFavorites
}

/**
 * 筛选在未来 withinHours 小时内到期（或已到期）待复习的讲义 ID 集合
 */
export function getDueReviewHandoutIds(userKey: string, withinHours = 48): Set<string> {
  const threshold = Date.now() + withinHours * 60 * 60 * 1000
  const dueIds = new Set<string>()
  for (const rec of readStore(userKey).recent) {
    if (rec.nextReviewAt <= threshold) {
      dueIds.add(rec.id)
    }
  }
  return dueIds
}
