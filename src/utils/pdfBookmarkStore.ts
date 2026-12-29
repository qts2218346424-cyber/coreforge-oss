export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface PdfBookmarkItem {
  id: string
  page: number
  label: string
  note: string
  createdAt: string
}

export interface PdfDocBookmarkState {
  lastPage: number
  totalPages: number
  updatedAt: string
  bookmarks: PdfBookmarkItem[]
}

const STORAGE_KEY = 'coreforge_pdf_bookmarks_v1'

function defaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function emptyState(): PdfDocBookmarkState {
  return {
    lastPage: 1,
    totalPages: 0,
    updatedAt: '',
    bookmarks: [],
  }
}

function readStore(storage: StorageLike | null): Record<string, PdfDocBookmarkState> {
  if (!storage) return {}
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStore(storage: StorageLike | null, store: Record<string, PdfDocBookmarkState>): void {
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // 忽略本地存储配额异常
  }
}

function clampPage(page: number, totalPages: number): number {
  const safe = Math.max(1, Math.floor(Number(page) || 1))
  if (totalPages > 0) return Math.min(totalPages, safe)
  return safe
}

export function loadPdfDocState(docKey: string, storage: StorageLike | null = defaultStorage()): PdfDocBookmarkState {
  if (!docKey) return emptyState()
  const store = readStore(storage)
  const item = store[docKey]
  if (!item || typeof item !== 'object') return emptyState()
  const totalPages = Math.max(0, Math.floor(Number(item.totalPages) || 0))
  return {
    lastPage: clampPage(item.lastPage, totalPages),
    totalPages,
    updatedAt: String(item.updatedAt || ''),
    bookmarks: Array.isArray(item.bookmarks)
      ? item.bookmarks
          .filter((b) => b && typeof b.id === 'string')
          .map((b) => ({
            id: b.id,
            page: Math.max(1, Math.floor(Number(b.page) || 1)),
            label: String(b.label || '重点页'),
            note: String(b.note || ''),
            createdAt: String(b.createdAt || ''),
          }))
          .sort((a, b) => a.page - b.page || a.createdAt.localeCompare(b.createdAt))
      : [],
  }
}

export function savePdfProgress(
  docKey: string,
  page: number,
  totalPages?: number,
  storage: StorageLike | null = defaultStorage()
): PdfDocBookmarkState {
  if (!docKey) return emptyState()
  const store = readStore(storage)
  const prev = loadPdfDocState(docKey, storage)
  const nextTotal = typeof totalPages === 'number' && totalPages >= 0 ? Math.floor(totalPages) : prev.totalPages
  const next: PdfDocBookmarkState = {
    ...prev,
    totalPages: nextTotal,
    lastPage: clampPage(page, nextTotal),
    updatedAt: new Date().toISOString(),
  }
  store[docKey] = next
  writeStore(storage, store)
  return next
}

export function upsertPdfBookmark(
  docKey: string,
  input: { id?: string; page: number; label: string; note?: string },
  storage: StorageLike | null = defaultStorage()
): PdfDocBookmarkState {
  if (!docKey) return emptyState()
  const store = readStore(storage)
  const prev = loadPdfDocState(docKey, storage)
  const page = clampPage(input.page, prev.totalPages)
  const id = input.id || `bm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const entry: PdfBookmarkItem = {
    id,
    page,
    label: (input.label || '').trim() || '重点页',
    note: (input.note || '').trim(),
    createdAt: new Date().toISOString(),
  }

  const nextBookmarks = [...prev.bookmarks.filter((b) => b.id !== id), entry].sort(
    (a, b) => a.page - b.page || a.createdAt.localeCompare(b.createdAt)
  )

  const next: PdfDocBookmarkState = {
    ...prev,
    bookmarks: nextBookmarks,
    updatedAt: new Date().toISOString(),
  }
  store[docKey] = next
  writeStore(storage, store)
  return next
}

export function removePdfBookmark(
  docKey: string,
  bookmarkId: string,
  storage: StorageLike | null = defaultStorage()
): PdfDocBookmarkState {
  if (!docKey) return emptyState()
  const store = readStore(storage)
  const prev = loadPdfDocState(docKey, storage)
  const next: PdfDocBookmarkState = {
    ...prev,
    bookmarks: prev.bookmarks.filter((b) => b.id !== bookmarkId),
    updatedAt: new Date().toISOString(),
  }
  store[docKey] = next
  writeStore(storage, store)
  return next
}

export function buildPdfBookmarksMarkdown(docTitle: string, state: PdfDocBookmarkState): string {
  const progressStr =
    state.totalPages > 0
      ? `第 ${state.lastPage} / ${state.totalPages} 页（${Math.round((state.lastPage / state.totalPages) * 100)}%）`
      : `第 ${state.lastPage} 页`

  const lines: string[] = [
    `# PDF 书签与页码批注 · ${docTitle || '未命名文档'}`,
    ``,
    `- **最近阅读进度**：${progressStr}`,
    `- **书签总数**：${state.bookmarks.length} 条`,
    ``,
    `## 页码书签清单`,
  ]

  if (state.bookmarks.length === 0) {
    lines.push(`- 暂无书签记录。`)
  } else {
    for (const bm of state.bookmarks) {
      const noteText = bm.note ? ` — ${bm.note}` : ''
      lines.push(`- **P.${bm.page}** [${bm.label}]${noteText}`)
    }
  }
  lines.push(``)

  return lines.join('\n')
}
