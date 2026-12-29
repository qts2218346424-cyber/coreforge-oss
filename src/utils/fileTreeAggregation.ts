export type FileExtFilter = 'all' | 'md' | 'pdf' | 'html'

export interface TreeNodeLite {
  name: string
  path: string
  type: 'file' | 'folder' | string
  children?: TreeNodeLite[]
}

export interface FileTreeAggregation {
  totalFiles: number
  totalFolders: number
  byExt: { md: number; pdf: number; html: number; other: number }
}

function getExtKey(name: string): 'md' | 'pdf' | 'html' | 'other' {
  const lower = String(name || '').toLowerCase()
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'md'
  if (lower.endsWith('.pdf')) return 'pdf'
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html'
  return 'other'
}

export function aggregateFileTree(nodes: readonly TreeNodeLite[]): FileTreeAggregation {
  let totalFiles = 0
  let totalFolders = 0
  const byExt = { md: 0, pdf: 0, html: 0, other: 0 }

  const walk = (list: readonly TreeNodeLite[]) => {
    for (const node of list || []) {
      if (!node) continue
      if (node.type === 'folder' || Array.isArray(node.children)) {
        totalFolders += 1
        walk(node.children || [])
      } else {
        totalFiles += 1
        byExt[getExtKey(node.name)] += 1
      }
    }
  }
  walk(nodes || [])

  return { totalFiles, totalFolders, byExt }
}

export function filterNodesByExtension<T extends TreeNodeLite>(
  nodes: readonly T[],
  ext: FileExtFilter
): T[] {
  if (ext === 'all') return [...(nodes || [])]

  const filterList = (list: readonly T[]): T[] => {
    const out: T[] = []
    for (const node of list || []) {
      if (!node) continue
      if (node.type === 'folder' || Array.isArray(node.children)) {
        const nextChildren = filterList((node.children || []) as T[])
        if (nextChildren.length > 0) {
          out.push({ ...node, children: nextChildren })
        }
      } else if (getExtKey(node.name) === ext) {
        out.push(node)
      }
    }
    return out
  }

  return filterList(nodes || [])
}
