export type FileTreeSortOrder = 'asc' | 'desc'

export interface FileTreePrefs {
  pinnedPaths: string[]
  recentPaths: string[]
  sortOrder: FileTreeSortOrder
}

export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

const STORAGE_KEY = 'coreforge_file_tree_prefs_v1'

const DEFAULT_PREFS: FileTreePrefs = {
  pinnedPaths: [],
  recentPaths: [],
  sortOrder: 'asc',
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export function loadFileTreePrefs(storage?: StorageLike | null): FileTreePrefs {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) return { ...DEFAULT_PREFS }
  try {
    const raw = store.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PREFS }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PREFS }
    return {
      pinnedPaths: Array.isArray(parsed.pinnedPaths)
        ? parsed.pinnedPaths.filter((x: unknown): x is string => typeof x === 'string' && x.length > 0)
        : [],
      recentPaths: Array.isArray(parsed.recentPaths)
        ? parsed.recentPaths.filter((x: unknown): x is string => typeof x === 'string' && x.length > 0)
        : [],
      sortOrder: parsed.sortOrder === 'desc' ? 'desc' : 'asc',
    }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

export function saveFileTreePrefs(prefs: FileTreePrefs, storage?: StorageLike | null): void {
  const store = storage === undefined ? defaultStorage() : storage
  try {
    store?.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage errors
  }
}

export function togglePinnedPath(
  prefs: FileTreePrefs,
  path: string,
  maxPins = 12
): FileTreePrefs {
  const clean = String(path || '').trim()
  if (!clean) return prefs
  const exists = prefs.pinnedPaths.includes(clean)
  const pinnedPaths = exists
    ? prefs.pinnedPaths.filter(p => p !== clean)
    : [clean, ...prefs.pinnedPaths].slice(0, Math.max(1, maxPins))
  return { ...prefs, pinnedPaths }
}

export function recordRecentPath(
  prefs: FileTreePrefs,
  path: string,
  maxRecents = 8
): FileTreePrefs {
  const clean = String(path || '').trim()
  if (!clean) return prefs
  const recentPaths = [clean, ...prefs.recentPaths.filter(p => p !== clean)].slice(
    0,
    Math.max(1, maxRecents)
  )
  return { ...prefs, recentPaths }
}

export function sortTreeNodes<T extends { name: string; type: string; children?: T[] }>(
  nodes: T[],
  order: FileTreeSortOrder
): T[] {
  const dir = order === 'desc' ? -1 : 1
  return [...nodes]
    .map(node =>
      node.type === 'folder' && Array.isArray(node.children)
        ? { ...node, children: sortTreeNodes(node.children, order) }
        : node
    )
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1
      }
      return a.name.localeCompare(b.name, 'zh-CN') * dir
    })
}

export function countTreeStats<T extends { type: string; children?: T[] }>(
  nodes: T[]
): { files: number; folders: number } {
  let files = 0
  let folders = 0
  for (const node of nodes) {
    if (node.type === 'folder') {
      folders++
      if (Array.isArray(node.children)) {
        const sub = countTreeStats(node.children)
        files += sub.files
        folders += sub.folders
      }
    } else {
      files++
    }
  }
  return { files, folders }
}
