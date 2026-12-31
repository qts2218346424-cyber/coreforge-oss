/**
 * 移动端 AI 对话快捷提问胶囊与草稿合并引擎（纯函数）
 */

export interface MobileChatQuickPrompt {
  id: string
  label: string
  text: string
}

export const MOBILE_CHAT_QUICK_PROMPTS: ReadonlyArray<MobileChatQuickPrompt> = [
  { id: 'mistake', label: '错题拆解', text: '请帮我按「审题卡点-核心定理-防错清单」拆解这道错题：' },
  { id: 'formula', label: '公式推导', text: '请分步推导以下公式并标注高频考法：' },
  { id: 'english', label: '长难句精翻', text: '请切分主干与从句并给出考研级译文：' },
  { id: 'politics', label: '采分点', text: '请列出这道政治分析题的核心踩分关键词：' },
  { id: 'review', label: '今日复盘', text: '请结合我今天的学习情况生成 3 条明日行动建议。' },
]

export function mergeMobilePromptDraft(existingInput: string, promptText: string): string {
  const cur = typeof existingInput === 'string' ? existingInput.trimEnd() : ''
  const next = typeof promptText === 'string' ? promptText.trim() : ''
  if (!next) return cur
  if (!cur) return next
  if (cur.includes(next)) return cur
  return `${cur}\n${next}`
}
