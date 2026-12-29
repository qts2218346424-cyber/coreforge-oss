export type SnapshotReason = 'save' | 'manual' | 'pre-restore'

export interface NoteSnapshot {
  id: string
  notePath: string
  title: string
  content: string
  savedAt: number
  wordCount: number
  reason: SnapshotReason
}

export interface DiffLine {
  type: 'same' | 'add' | 'remove'
  text: string
}

export interface LineDiffResult {
  lines: DiffLine[]
  added: number
  removed: number
  truncated?: boolean
}

export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

const KEY_PREFIX = 'coreforge_note_snapshots_v1:'
const MAX_DIFF_LINES = 260

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

function keyFor(notePath: string): string {
  return `${KEY_PREFIX}${String(notePath || '').trim()}`
}

export function loadNoteSnapshots(notePath: string, storage?: StorageLike | null): NoteSnapshot[] {
  const path = String(notePath || '').trim()
  if (!path) return []
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) return []
  try {
    const raw = store.getItem(keyFor(path))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is NoteSnapshot =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.notePath === 'string' &&
        typeof item.content === 'string' &&
        typeof item.savedAt === 'number'
    )
  } catch {
    return []
  }
}

export function saveNoteSnapshot(
  notePath: string,
  title: string,
  content: string,
  reason: SnapshotReason,
  storage?: StorageLike | null,
  maxPerNote = 15,
  nowMs = Date.now()
): NoteSnapshot[] {
  const path = String(notePath || '').trim()
  if (!path) return []
  const store = storage === undefined ? defaultStorage() : storage
  const existing = loadNoteSnapshots(path, store)
  if (reason !== 'pre-restore' && existing[0]?.content === content) {
    return existing
  }
  const snap: NoteSnapshot = {
    id: `snap_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
    notePath: path,
    title: String(title || '').trim() || path.split('/').pop()?.replace(/\.md$/i, '') || '未命名笔记',
    content,
    savedAt: nowMs,
    wordCount: content.replace(/\s+/g, '').length,
    reason,
  }
  const next = [snap, ...existing].slice(0, Math.max(1, maxPerNote))
  try {
    store?.setItem(keyFor(path), JSON.stringify(next))
  } catch {
    // 忽略配额错误
  }
  return next
}

export function clearNoteSnapshots(notePath: string, storage?: StorageLike | null): void {
  const path = String(notePath || '').trim()
  if (!path) return
  const store = storage === undefined ? defaultStorage() : storage
  try {
    store?.removeItem(keyFor(path))
  } catch {
    // ignore
  }
}

export function computeLineDiff(oldText: string, newText: string): LineDiffResult {
  const aAll = String(oldText || '').replace(/\r\n/g, '\n').split('\n')
  const bAll = String(newText || '').replace(/\r\n/g, '\n').split('\n')
  const truncated = aAll.length > MAX_DIFF_LINES || bAll.length > MAX_DIFF_LINES
  const a = truncated ? aAll.slice(0, MAX_DIFF_LINES) : aAll
  const b = truncated ? bAll.slice(0, MAX_DIFF_LINES) : bAll

  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const lines: DiffLine[] = []
  let i = 0
  let j = 0
  let added = 0
  let removed = 0

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({ type: 'same', text: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'remove', text: a[i] })
      removed++
      i++
    } else {
      lines.push({ type: 'add', text: b[j] })
      added++
      j++
    }
  }
  while (i < m) {
    lines.push({ type: 'remove', text: a[i++] })
    removed++
  }
  while (j < n) {
    lines.push({ type: 'add', text: b[j++] })
    added++
  }

  return { lines, added, removed, truncated }
}
