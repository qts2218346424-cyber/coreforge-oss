export type EssayWordStatus = 'empty' | 'too_short' | 'ideal' | 'too_long'

export interface OverusedWordItem {
  word: string
  count: number
}

export interface EssayStyleReport {
  wordCount: number
  targetMin: number
  targetMax: number
  wordStatus: EssayWordStatus
  sentenceCount: number
  avgSentenceLength: number
  lexicalDiversity: number
  matchedConnectors: string[]
  recommendedConnectors: string[]
  complexClauseCount: number
  overusedWords: OverusedWordItem[]
  styleScore: number
  suggestions: string[]
}

export const ACADEMIC_CONNECTORS: readonly string[] = [
  'however',
  'moreover',
  'furthermore',
  'consequently',
  'nevertheless',
  'nonetheless',
  'therefore',
  'thus',
  'in addition',
  'besides',
  'for instance',
  'for example',
  'specifically',
  'meanwhile',
  'from my perspective',
  'in my view',
  'as far as i am concerned',
  'as a result',
  'in conclusion',
  'to sum up',
  'on the one hand',
  'on the other hand',
  'undoubtedly',
  'apparently',
  'in contrast',
  'similarly',
  'above all',
  'last but not least',
]

const STOP_WORDS = new Set<string>([
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'else', 'of', 'in', 'on', 'at', 'to', 'for',
  'with', 'from', 'by', 'as', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
  'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may',
  'might', 'must', 'that', 'this', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'we',
  'us', 'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'i', 'me', 'my', 'not', 'no',
  'so', 'than', 'too', 'very', 'just', 'also', 'into', 'over', 'after', 'before', 'about',
  'such', 'some', 'any', 'more', 'most', 'all', 'each', 'both', 'few', 'many', 'much', 'other',
  'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how', 'what', 'there', 'here',
])

const COMPLEX_CLAUSE_SIGNALS = [
  /\bwhich\b/gi,
  /\balthough\b/gi,
  /\bthough\b/gi,
  /\beven though\b/gi,
  /\bwhereas\b/gi,
  /\bwhile\b/gi,
  /\bbecause\b/gi,
  /\bsince\b/gi,
  /\bunless\b/gi,
  /\bnot only\b/gi,
  /\bwhether\b/gi,
  /\bwho\b/gi,
  /\bwhose\b/gi,
  /\bthat\b/gi,
]

function resolveTargetRange(examType: string, category: string): [number, number] {
  const cat = (category || '').toLowerCase()
  if (cat.includes('small') || cat.includes('letter') || cat.includes('notice')) {
    return [100, 130]
  }
  if (examType === 'english_2') {
    return [150, 180]
  }
  return [160, 200]
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function analyzeEssayStyle(
  text: string,
  examType: 'english_1' | 'english_2' | string,
  category: string
): EssayStyleReport {
  const [targetMin, targetMax] = resolveTargetRange(examType, category)
  const trimmed = (text || '').trim()

  if (!trimmed) {
    return {
      wordCount: 0,
      targetMin,
      targetMax,
      wordStatus: 'empty',
      sentenceCount: 0,
      avgSentenceLength: 0,
      lexicalDiversity: 0,
      matchedConnectors: [],
      recommendedConnectors: ['from my perspective', 'moreover', 'for instance', 'consequently', 'in conclusion'],
      complexClauseCount: 0,
      overusedWords: [],
      styleScore: 0,
      suggestions: [`建议先构思三段式提纲，目标词数控制在 ${targetMin}–${targetMax} 词。`],
    }
  }

  const rawWords = trimmed.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) ?? []
  const wordCount = rawWords.length

  let wordStatus: EssayWordStatus = 'ideal'
  if (wordCount === 0) wordStatus = 'empty'
  else if (wordCount < targetMin) wordStatus = 'too_short'
  else if (wordCount > targetMax) wordStatus = 'too_long'

  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z]/.test(s))
  const sentenceCount = Math.max(sentences.length, wordCount > 0 ? 1 : 0)
  const avgSentenceLength = sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0

  const lowerWords = rawWords.map((w) => w.toLowerCase())
  const contentWords = lowerWords.filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  const uniqueContent = new Set(contentWords)
  const lexicalDiversity =
    contentWords.length > 0 ? Math.round((uniqueContent.size / contentWords.length) * 100) : 0

  const freq = new Map<string, number>()
  for (const w of contentWords) {
    if (w.length >= 4) {
      freq.set(w, (freq.get(w) ?? 0) + 1)
    }
  }
  const overusedWords: OverusedWordItem[] = Array.from(freq.entries())
    .filter(([, count]) => count >= 4)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }))

  const lowerText = trimmed.toLowerCase()
  const matchedConnectors: string[] = []
  for (const conn of ACADEMIC_CONNECTORS) {
    const pattern = new RegExp(`\\b${escapeRegex(conn).replace(/\s+/g, '\\s+')}\\b`, 'i')
    if (pattern.test(lowerText)) {
      matchedConnectors.push(conn)
    }
  }

  const preferredPool = [
    'from my perspective',
    'moreover',
    'for instance',
    'nevertheless',
    'consequently',
    'on the one hand',
    'on the other hand',
    'in conclusion',
    'undoubtedly',
    'specifically',
    'furthermore',
    'in contrast',
  ]
  const recommendedConnectors = preferredPool
    .filter((p) => !matchedConnectors.includes(p))
    .slice(0, 6)

  let complexClauseCount = 0
  for (const regex of COMPLEX_CLAUSE_SIGNALS) {
    const matches = lowerText.match(regex)
    if (matches) complexClauseCount += matches.length
  }

  // 计算风格自检分（0–100）：字数 35 + 词汇多样性 25 + 衔接词 20 + 句式复杂度 20
  let wordScore = 0
  if (wordStatus === 'ideal') {
    wordScore = 35
  } else if (wordStatus === 'too_short') {
    wordScore = Math.max(4, Math.round((wordCount / targetMin) * 32))
  } else if (wordStatus === 'too_long') {
    const overflow = wordCount - targetMax
    wordScore = Math.max(18, 35 - Math.round(overflow * 0.25))
  }

  const diversityScore = Math.min(25, Math.round((lexicalDiversity / 70) * 25))
  const connectorScore = Math.min(20, matchedConnectors.length * 5)
  const complexScore = Math.min(20, complexClauseCount * 5)

  const penalty = Math.min(10, overusedWords.length * 2)
  const styleScore = Math.max(0, Math.min(100, wordScore + diversityScore + connectorScore + complexScore - penalty))

  const suggestions: string[] = []
  if (wordStatus === 'too_short') {
    suggestions.push(`当前 ${wordCount} 词，距考纲建议下限（${targetMin} 词）还差 ${targetMin - wordCount} 词，建议补充原因论证或具体例证。`)
  } else if (wordStatus === 'too_long') {
    suggestions.push(`当前 ${wordCount} 词，超出建议上限（${targetMax} 词）${wordCount - targetMax} 词，建议删减冗余修饰以提高卷面紧凑度。`)
  }
  if (matchedConnectors.length < 3) {
    suggestions.push(`衔接词偏少（命中 ${matchedConnectors.length} 个），可引入 ${recommendedConnectors.slice(0, 2).join(' / ')} 增强段内与段间逻辑。`)
  }
  if (complexClauseCount < 2 && sentenceCount >= 2) {
    suggestions.push('复杂句式偏少，建议将 1–2 个短句合并为 which / although / not only 引导的从句。')
  }
  if (lexicalDiversity > 0 && lexicalDiversity < 55) {
    suggestions.push(`实词丰富度为 ${lexicalDiversity}%，建议用近义高阶表达替换重复基础词。`)
  }
  if (overusedWords.length > 0) {
    const top = overusedWords.slice(0, 3).map((i) => `${i.word}(${i.count}次)`).join('、')
    suggestions.push(`检测到高频重复词：${top}，建议使用同义词替换降低重复率。`)
  }
  if (suggestions.length === 0) {
    suggestions.push('字数、衔接与句式结构已达到考纲优质标准，可进一步打磨结尾升华句与拼写细节。')
  }

  return {
    wordCount,
    targetMin,
    targetMax,
    wordStatus,
    sentenceCount,
    avgSentenceLength,
    lexicalDiversity,
    matchedConnectors,
    recommendedConnectors,
    complexClauseCount,
    overusedWords,
    styleScore,
    suggestions: suggestions.slice(0, 4),
  }
}

export function buildEssayCoachMarkdown(
  promptTitle: string,
  examLabel: string,
  essayText: string,
  report: EssayStyleReport
): string {
  const statusLabel: Record<EssayWordStatus, string> = {
    empty: '未作答',
    too_short: '偏短（低于考纲下限）',
    ideal: '字数达标',
    too_long: '偏长（超出建议上限）',
  }

  const lines: string[] = [
    `# 考研英语作文自检复盘单`,
    ``,
    `- **题目**：${promptTitle || '未命名写作题目'}`,
    `- **题型与考纲**：${examLabel}`,
    `- **综合风格分**：${report.styleScore} / 100`,
    `- **词数状态**：${report.wordCount} 词（建议 ${report.targetMin}–${report.targetMax} 词 · ${statusLabel[report.wordStatus]}）`,
    `- **句数 / 平均句长**：${report.sentenceCount} 句 / ${report.avgSentenceLength} 词`,
    `- **实词丰富度**：${report.lexicalDiversity}%`,
    `- **复杂句信号数**：${report.complexClauseCount}`,
    `- **命中衔接词**：${report.matchedConnectors.length > 0 ? report.matchedConnectors.join('、') : '暂无'}`,
    ``,
    `## 提分优化建议`,
    ...report.suggestions.map((s) => `- ${s}`),
    ``,
  ]

  if (report.overusedWords.length > 0) {
    lines.push(`## 高频重复词预警`)
    for (const item of report.overusedWords) {
      lines.push(`- \`${item.word}\`：出现 ${item.count} 次`)
    }
    lines.push(``)
  }

  lines.push(`## 作文草稿原文`)
  lines.push(essayText.trim() || '（空）')
  lines.push(``)

  return lines.join('\n')
}
