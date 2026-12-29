export interface TimelineEventLike {
  id: string
  year: number
  date: string
  title: string
  keyTag: string
  significance: string
  era: string
  importance: number
  isHistoricalFirst?: boolean
  isRecentCivicCurrent?: boolean
  pitfall?: string
}

export type TimelineDrillKind = 'year_from_event' | 'keytag_from_event' | 'event_from_year'

export interface TimelineDrillQuestion {
  id: string
  sourceId: string
  year: number
  era: string
  kind: TimelineDrillKind
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface TimelineDrillEvaluation {
  total: number
  answered: number
  correct: number
  accuracy: number
  weakEras: Array<{ era: string; wrongCount: number }>
  wrongItems: TimelineDrillQuestion[]
}

function createSeededRng(seed: number): () => number {
  let state = (Math.floor(seed) >>> 0) || 1
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

export function generateTimelineDrillQuestions(
  items: readonly TimelineEventLike[],
  count = 5,
  seed = 2027
): TimelineDrillQuestion[] {
  if (!Array.isArray(items) || items.length < 4 || count <= 0) {
    return []
  }

  const rng = createSeededRng(seed)
  const prioritized = items.filter((item) => item.importance >= 4)
  const sourcePool = prioritized.length >= 4 ? prioritized : items
  const picked = shuffleWithRng(sourcePool, rng).slice(0, Math.min(count, sourcePool.length))
  const kinds: TimelineDrillKind[] = ['year_from_event', 'keytag_from_event', 'event_from_year']

  const questions: TimelineDrillQuestion[] = []

  for (let idx = 0; idx < picked.length; idx++) {
    const target = picked[idx]
    const kind = kinds[idx % kinds.length]

    let prompt = ''
    let correctText = ''
    let distractorCandidates: string[] = []

    if (kind === 'year_from_event') {
      prompt = `「${target.title}」发生在哪一年？`
      correctText = `${target.year}年`
      distractorCandidates = shuffleWithRng(
        items.filter((i) => i.year !== target.year).map((i) => `${i.year}年`),
        rng
      )
    } else if (kind === 'keytag_from_event') {
      prompt = `下列关于「${target.title}（${target.year}）」的考研定性表述，最准确的是哪一项？`
      correctText = target.keyTag.trim()
      distractorCandidates = shuffleWithRng(
        items
          .filter((i) => i.id !== target.id && i.keyTag.trim() && i.keyTag.trim() !== correctText)
          .map((i) => i.keyTag.trim()),
        rng
      )
    } else {
      prompt = `以下哪一重大史实发生于 ${target.year} 年（${target.date}）？`
      correctText = target.title.trim()
      distractorCandidates = shuffleWithRng(
        items
          .filter((i) => i.id !== target.id && i.year !== target.year && i.title.trim() !== correctText)
          .map((i) => i.title.trim()),
        rng
      )
    }

    const uniqueOptions = new Set<string>([correctText])
    for (const candidate of distractorCandidates) {
      if (uniqueOptions.size >= 4) break
      if (candidate && !uniqueOptions.has(candidate)) {
        uniqueOptions.add(candidate)
      }
    }

    if (uniqueOptions.size < 4) {
      continue
    }

    const shuffledOptions = shuffleWithRng(Array.from(uniqueOptions), rng)
    const correctIndex = shuffledOptions.indexOf(correctText)

    const pitfallSuffix = target.pitfall ? ` 易混辨析：${target.pitfall}` : ''
    questions.push({
      id: `drill_${target.id}_${idx}`,
      sourceId: target.id,
      year: target.year,
      era: target.era,
      kind,
      prompt,
      options: shuffledOptions,
      correctIndex,
      explanation: `${target.date}「${target.title}」：${target.significance}${pitfallSuffix}`,
    })
  }

  return questions
}

export function evaluateTimelineDrill(
  questions: readonly TimelineDrillQuestion[],
  answers: Record<string, number>
): TimelineDrillEvaluation {
  const total = questions.length
  let answered = 0
  let correct = 0
  const wrongByEra = new Map<string, number>()
  const wrongItems: TimelineDrillQuestion[] = []

  for (const q of questions) {
    const picked = answers[q.id]
    if (typeof picked !== 'number') continue
    answered += 1
    if (picked === q.correctIndex) {
      correct += 1
    } else {
      wrongItems.push(q)
      wrongByEra.set(q.era, (wrongByEra.get(q.era) ?? 0) + 1)
    }
  }

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
  const weakEras = Array.from(wrongByEra.entries())
    .map(([era, wrongCount]) => ({ era, wrongCount }))
    .sort((a, b) => b.wrongCount - a.wrongCount || a.era.localeCompare(b.era))

  return {
    total,
    answered,
    correct,
    accuracy,
    weakEras,
    wrongItems,
  }
}

export function buildTimelineCheatSheetMarkdown(
  items: readonly TimelineEventLike[],
  title = '考研政治史纲高频年份速查表'
): string {
  const sorted = [...items].sort((a, b) => a.year - b.year || a.date.localeCompare(b.date))
  const lines: string[] = [
    `# ${title}`,
    ``,
    `共收录 **${sorted.length}** 个核心节点（按年份升序排列）。`,
    ``,
  ]

  for (const item of sorted) {
    const tags: string[] = []
    if (item.isHistoricalFirst) tags.push('[史上第一]')
    if (item.isRecentCivicCurrent) tags.push('[时政热点]')
    const tagStr = tags.length > 0 ? ` ${tags.join(' ')}` : ''
    lines.push(`## ${item.year} · ${item.title}${tagStr}`)
    lines.push(`- **时间**：${item.date}`)
    lines.push(`- **考研定性**：${item.keyTag}`)
    lines.push(`- **历史意义**：${item.significance}`)
    if (item.pitfall) {
      lines.push(`- **易混陷阱**：${item.pitfall}`)
    }
    lines.push(``)
  }

  return lines.join('\n')
}
