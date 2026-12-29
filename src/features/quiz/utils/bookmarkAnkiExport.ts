export interface BookmarkExportItem {
  question: {
    question: string
    domain?: string
    subject?: string
    chapter?: string
    options?: Record<string, string | undefined>
    answer?: string
    explanation?: string
  }
  note?: string
}

export function escapeCsvField(value: string): string {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function buildBookmarksAnkiCsv(records: BookmarkExportItem[]): string {
  const header = 'Front,Back,Tags'
  const rows = records.map(rec => {
    const q = rec.question
    const frontParts: string[] = [String(q.question || '').trim()]
    if (q.options && typeof q.options === 'object') {
      const opts = Object.entries(q.options)
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => `${k}. ${v}`)
      if (opts.length > 0) {
        frontParts.push('', ...opts)
      }
    }
    const backParts: string[] = []
    if (q.answer) backParts.push(`答案：${q.answer}`)
    if (q.explanation) backParts.push(`解析：${q.explanation}`)
    if (rec.note) backParts.push(`我的备注：${rec.note}`)

    const rawTags = [q.domain, q.subject, q.chapter]
      .filter((t): t is string => Boolean(t && String(t).trim()))
      .map(t => String(t).trim().replace(/\s+/g, '_'))
    const uniqueTags = Array.from(new Set(rawTags)).join(' ')

    return [
      escapeCsvField(frontParts.join('\n')),
      escapeCsvField(backParts.join('\n')),
      escapeCsvField(uniqueTags),
    ].join(',')
  })

  return `\uFEFF${[header, ...rows].join('\r\n')}`
}

export function summarizeBookmarks(records: BookmarkExportItem[]): {
  total: number
  withNoteCount: number
  withNotePct: number
  byDomain: Array<{ domain: string; count: number }>
} {
  const total = records.length
  let withNoteCount = 0
  const counts = new Map<string, number>()

  for (const r of records) {
    if (r.note && r.note.trim()) withNoteCount++
    const d = r.question.domain || 'general'
    counts.set(d, (counts.get(d) || 0) + 1)
  }

  return {
    total,
    withNoteCount,
    withNotePct: total > 0 ? Math.round((withNoteCount / total) * 100) : 0,
    byDomain: Array.from(counts.entries())
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count),
  }
}
