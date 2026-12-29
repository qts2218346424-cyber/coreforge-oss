export interface ChatMessageLike {
  id?: string
  role: 'user' | 'assistant' | string
  content: string
  timestamp?: number
}

export interface ChatOutlineEntry {
  index: number
  messageIndex: number
  preview: string
  wordCount: number
}

export interface ChatSessionStats {
  totalMessages: number
  userTurns: number
  assistantTurns: number
  totalChars: number
}

export function extractChatOutline(messages: ChatMessageLike[]): ChatOutlineEntry[] {
  const safe = Array.isArray(messages) ? messages : []
  const result: ChatOutlineEntry[] = []
  safe.forEach((msg, messageIndex) => {
    if (msg.role !== 'user') return
    const clean = String(msg.content || '').replace(/\s+/g, ' ').trim()
    if (!clean) return
    const preview = clean.length > 48 ? `${clean.slice(0, 48)}…` : clean
    result.push({
      index: result.length + 1,
      messageIndex,
      preview,
      wordCount: clean.replace(/\s+/g, '').length,
    })
  })
  return result
}

export function computeChatStats(messages: ChatMessageLike[]): ChatSessionStats {
  const safe = Array.isArray(messages) ? messages : []
  let userTurns = 0
  let assistantTurns = 0
  let totalChars = 0

  for (const msg of safe) {
    if (msg.role === 'user') userTurns++
    else if (msg.role === 'assistant') assistantTurns++
    totalChars += String(msg.content || '').replace(/\s+/g, '').length
  }

  return {
    totalMessages: safe.length,
    userTurns,
    assistantTurns,
    totalChars,
  }
}

export function buildChatMarkdownTranscript(
  messages: ChatMessageLike[],
  title = 'AI 导师研学对话纪要'
): string {
  const safe = Array.isArray(messages) ? messages : []
  const stats = computeChatStats(safe)
  const outline = extractChatOutline(safe)

  const lines: string[] = [
    `# ${title}`,
    '',
    `> 共 ${stats.userTurns} 轮提问 · ${stats.assistantTurns} 条回答 · ${stats.totalChars} 字`,
    '',
  ]

  if (outline.length > 0) {
    lines.push('## 提问目录')
    outline.forEach(item => {
      lines.push(`${item.index}. ${item.preview}`)
    })
    lines.push('')
  }

  lines.push('## 完整对话实录')
  safe.forEach((msg, idx) => {
    const label = msg.role === 'user' ? '🙋 我的提问' : '🤖 AI 导师'
    lines.push(`### ${idx + 1}. ${label}`, '', String(msg.content || '').trim(), '')
  })

  return lines.join('\n')
}
