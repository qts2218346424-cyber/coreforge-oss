export type SpeechPaceMode = 'slow' | 'standard' | 'fast'

export const SPEECH_PACE_WPM: Record<SpeechPaceMode, { label: string; wpm: number }> = {
  slow: { label: '稳健慢速 (110词/分)', wpm: 110 },
  standard: { label: '考场标准 (130词/分)', wpm: 130 },
  fast: { label: '流利较快 (150词/分)', wpm: 150 },
}

export interface SpeechSectionCheck {
  key: 'greeting' | 'background' | 'project' | 'researchPlan' | 'closing'
  label: string
  matched: boolean
}

export interface EnglishIntroSpeechReport {
  wordCount: number
  sentenceCount: number
  paceMode: SpeechPaceMode
  wpm: number
  estimatedSeconds: number
  durationLabel: string
  durationStatus: 'empty' | 'short' | 'ideal' | 'long'
  sections: SpeechSectionCheck[]
  structureScore: number
  suggestions: string[]
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  if (m === 0) return `${r}秒`
  return `${m}分${String(r).padStart(2, '0')}秒`
}

export function analyzeEnglishIntroSpeech(
  script: string,
  paceMode: SpeechPaceMode = 'standard'
): EnglishIntroSpeechReport {
  const trimmed = String(script || '').trim()
  const wpm = SPEECH_PACE_WPM[paceMode]?.wpm || 130
  const words = trimmed.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) ?? []
  const wordCount = words.length
  const sentences = trimmed.split(/[.!?]+/).filter((s) => /[A-Za-z]/.test(s))
  const sentenceCount = Math.max(sentences.length, wordCount > 0 ? 1 : 0)
  const estimatedSeconds = wordCount > 0 ? Math.round((wordCount / wpm) * 60) : 0

  let durationStatus: 'empty' | 'short' | 'ideal' | 'long' = 'ideal'
  if (wordCount === 0) durationStatus = 'empty'
  else if (estimatedSeconds < 75) durationStatus = 'short'
  else if (estimatedSeconds > 160) durationStatus = 'long'

  const lower = trimmed.toLowerCase()
  const sections: SpeechSectionCheck[] = [
    { key: 'greeting', label: '礼貌问候', matched: /(good\s+(morning|afternoon|evening)|dear\s+professors?|honored\s+to\s+be\s+here)/i.test(lower) },
    { key: 'background', label: '学历与专业', matched: /(university|college|major|graduat|bachelor|undergraduate)/i.test(lower) },
    { key: 'project', label: '科研或项目经历', matched: /(project|research|competition|intern|experiment|paper|thesis|developed)/i.test(lower) },
    { key: 'researchPlan', label: '读研规划', matched: /(plan|future|master|postgraduate|graduate\s+study|focus\s+on|dive\s+into|goal)/i.test(lower) },
    { key: 'closing', label: '致谢结尾', matched: /(thank\s+you|appreciate|listening|that['’]?s\s+all)/i.test(lower) },
  ]

  const matchedCount = sections.filter((s) => s.matched).length
  const structureScore = Math.round((matchedCount / sections.length) * 100)

  const suggestions: string[] = []
  if (durationStatus === 'empty') {
    suggestions.push('请输入或选择英文自我介绍文稿以开始语速与结构评分。')
  } else if (durationStatus === 'short') {
    suggestions.push(`预计演讲时长 ${formatDuration(estimatedSeconds)}，偏短；建议补充 1 段具体项目贡献或读研规划（目标 1.5–2.5 分钟）。`)
  } else if (durationStatus === 'long') {
    suggestions.push(`预计演讲时长 ${formatDuration(estimatedSeconds)}，超过常见 2.5 分钟红线；建议精简寒暄与重复形容词。`)
  }
  const missing = sections.filter((s) => !s.matched).map((s) => s.label)
  if (missing.length > 0 && wordCount > 0) {
    suggestions.push(`建议补齐缺失结构模块：${missing.join('、')}。`)
  }
  if (suggestions.length === 0) {
    suggestions.push('时长与五段式结构均达到复试黄金标准，建议大声脱稿演练并控制停顿节奏。')
  }

  return {
    wordCount,
    sentenceCount,
    paceMode,
    wpm,
    estimatedSeconds,
    durationLabel: formatDuration(estimatedSeconds),
    durationStatus,
    sections,
    structureScore,
    suggestions,
  }
}

export function buildEnglishIntroSpeechMarkdown(
  script: string,
  report: EnglishIntroSpeechReport
): string {
  const lines: string[] = [
    `# 复试英语自我介绍语速与结构评估`,
    ``,
    `- **词数 / 句数**：${report.wordCount} 词 / ${report.sentenceCount} 句`,
    `- **预计时长（${report.wpm} WPM）**：${report.durationLabel}`,
    `- **五段式结构分**：${report.structureScore} / 100`,
    ``,
    `## 结构完整度核对`,
    ...report.sections.map((s) => `- [${s.matched ? 'x' : ' '}] ${s.label}`),
    ``,
    `## 优化建议`,
    ...report.suggestions.map((s) => `- ${s}`),
    ``,
    `## 自我介绍文稿`,
    script.trim() || '（空）',
    ``,
  ]
  return lines.join('\n')
}
