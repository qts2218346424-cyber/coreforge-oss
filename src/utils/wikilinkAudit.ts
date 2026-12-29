export type WikilinkStatus = 'valid' | 'broken' | 'self'

export interface WikilinkReference {
  raw: string
  target: string
  heading?: string
  alias?: string
  line: number
  status: WikilinkStatus
}

export interface WikilinkAuditReport {
  totalCount: number
  uniqueTargets: number
  validCount: number
  brokenCount: number
  selfCount: number
  healthPercent: number
  links: WikilinkReference[]
  missingTargets: string[]
}

function normalizeNoteKey(name: string): string {
  return String(name || '')
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .pop()!
    .replace(/\.md$/i, '')
    .trim()
    .toLowerCase()
}

export function extractWikilinks(
  markdown: string
): Array<{ raw: string; target: string; heading?: string; alias?: string; line: number }> {
  const lines = String(markdown || '').split(/\r?\n/)
  const results: Array<{ raw: string; target: string; heading?: string; alias?: string; line: number }> = []
  let inFence = false

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    if (/^\s*(```|~~~)/.test(rawLine)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    // 移除行内代码后再匹配双向链接，防止示例代码误判
    const scrubbed = rawLine.replace(/`[^`]*`/g, '')
    const re = /\[\[([^\]]+)\]\]/g
    let match: RegExpExecArray | null
    while ((match = re.exec(scrubbed)) !== null) {
      const inner = match[1].trim()
      if (!inner) continue
      const [beforeAlias, aliasPart] = inner.split('|')
      const [targetPart, headingPart] = (beforeAlias || '').split('#')
      const target = (targetPart || '').trim()
      if (!target) continue
      results.push({
        raw: match[0],
        target,
        heading: headingPart?.trim() || undefined,
        alias: aliasPart?.trim() || undefined,
        line: i + 1,
      })
    }
  }

  return results
}

export function auditNoteWikilinks(
  markdown: string,
  knownNoteNames: readonly string[],
  currentNoteName?: string
): WikilinkAuditReport {
  const knownSet = new Set<string>()
  for (const name of knownNoteNames || []) {
    const k = normalizeNoteKey(name)
    if (k) knownSet.add(k)
  }
  const currentKey = currentNoteName ? normalizeNoteKey(currentNoteName) : ''

  const extracted = extractWikilinks(markdown)
  const links: WikilinkReference[] = []
  const uniqueTargetSet = new Set<string>()
  const missingSet = new Set<string>()

  let validCount = 0
  let brokenCount = 0
  let selfCount = 0

  for (const ref of extracted) {
    const key = normalizeNoteKey(ref.target)
    uniqueTargetSet.add(key)

    let status: WikilinkStatus = 'broken'
    if (currentKey && key === currentKey) {
      status = 'self'
      selfCount += 1
    } else if (knownSet.has(key)) {
      status = 'valid'
      validCount += 1
    } else {
      status = 'broken'
      brokenCount += 1
      missingSet.add(ref.target)
    }

    links.push({ ...ref, status })
  }

  const totalCount = links.length
  const healthPercent =
    totalCount === 0 ? 100 : Math.round(((validCount + selfCount) / totalCount) * 100)

  return {
    totalCount,
    uniqueTargets: uniqueTargetSet.size,
    validCount,
    brokenCount,
    selfCount,
    healthPercent,
    links,
    missingTargets: Array.from(missingSet),
  }
}

export function buildWikilinkAuditMarkdown(
  noteTitle: string,
  report: WikilinkAuditReport
): string {
  const lines: string[] = [
    `# 双向链接健康检查 · ${noteTitle || '当前笔记'}`,
    ``,
    `- **双链健康度**：${report.healthPercent}%`,
    `- **链接统计**：共 ${report.totalCount} 条（有效 ${report.validCount} / 死链 ${report.brokenCount} / 自引 ${report.selfCount}）`,
    ``,
  ]

  if (report.missingTargets.length > 0) {
    lines.push(`## 待补建死链目标清单`)
    for (const target of report.missingTargets) {
      lines.push(`- [ ] 创建笔记 \`${target}.md\``)
    }
    lines.push(``)
  } else {
    lines.push(`全部双向链接均有效，无待补建死链。`)
    lines.push(``)
  }

  return lines.join('\n')
}
