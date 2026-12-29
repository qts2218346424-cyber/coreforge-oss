export interface MarkdownHeadingItem {
  id: string
  level: 1 | 2 | 3 | 4
  text: string
  line: number
  charOffset: number
  sectionWords: number
}

function cleanHeadingText(raw: string): string {
  return raw
    .replace(/\s+#+\s*$/, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim()
}

function countNonWhitespace(text: string): number {
  return text.replace(/\s+/g, '').length
}

export function extractMarkdownOutline(markdown: string): MarkdownHeadingItem[] {
  const source = String(markdown || '')
  if (!source) return []

  const rawLines = source.split('\n')
  const items: Array<{
    level: 1 | 2 | 3 | 4
    text: string
    line: number
    charOffset: number
    bodyStartOffset: number
    nextLineIndex: number
  }> = []

  let inFence = false
  let fenceChar = ''
  let offset = 0

  for (let i = 0; i < rawLines.length; i++) {
    const lineRaw = rawLines[i]
    const lineNoCr = lineRaw.replace(/\r$/, '')
    const trimmed = lineNoCr.trimStart()

    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (fenceMatch) {
      const ch = fenceMatch[1][0]
      if (!inFence) {
        inFence = true
        fenceChar = ch
      } else if (ch === fenceChar) {
        inFence = false
        fenceChar = ''
      }
      offset += lineRaw.length + 1
      continue
    }

    if (!inFence) {
      const hMatch = lineNoCr.match(/^(#{1,4})\s+(.+)$/)
      if (hMatch) {
        const level = hMatch[1].length as 1 | 2 | 3 | 4
        const text = cleanHeadingText(hMatch[2])
        if (text) {
          items.push({
            level,
            text,
            line: i + 1,
            charOffset: offset,
            bodyStartOffset: offset + lineRaw.length + 1,
            nextLineIndex: i + 1,
          })
        }
      }
    }

    offset += lineRaw.length + 1
  }

  const slugCounts = new Map<string, number>()

  return items.map((item, idx) => {
    let sectionEndOffset = source.length
    for (let j = idx + 1; j < items.length; j++) {
      if (items[j].level <= item.level) {
        sectionEndOffset = items[j].charOffset
        break
      }
    }
    const sectionText =
      sectionEndOffset > item.bodyStartOffset
        ? source.slice(item.bodyStartOffset, sectionEndOffset)
        : ''
    const baseSlug = item.text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-') || `heading-${item.line}`
    const count = (slugCounts.get(baseSlug) || 0) + 1
    slugCounts.set(baseSlug, count)
    const id = count === 1 ? baseSlug : `${baseSlug}-${count}`

    return {
      id,
      level: item.level,
      text: item.text,
      line: item.line,
      charOffset: item.charOffset,
      sectionWords: countNonWhitespace(sectionText),
    }
  })
}

export function buildOutlineMarkdownSummary(items: MarkdownHeadingItem[]): string {
  if (!items.length) return ''
  const minLevel = Math.min(...items.map(i => i.level))
  return items
    .map(item => {
      const indent = '  '.repeat(Math.max(0, item.level - minLevel))
      return `${indent}- ${item.text}（${item.sectionWords} 字）`
    })
    .join('\n')
}
