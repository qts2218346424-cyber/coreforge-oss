/**
 * 移动端 Markdown 编辑器高频快捷符号工具条引擎（纯函数）
 */

export interface MobileMarkdownSnippet {
  id: string
  label: string
  prefix: string
  suffix?: string
  placeholder?: string
  block?: boolean
}

export const MOBILE_MD_SNIPPETS: ReadonlyArray<MobileMarkdownSnippet> = [
  { id: 'h2', label: 'H2', prefix: '## ', placeholder: '小节标题', block: true },
  { id: 'bold', label: 'B', prefix: '**', suffix: '**', placeholder: '重点' },
  { id: 'math', label: '$$', prefix: '$$\n', suffix: '\n$$', placeholder: 'f(x) = ', block: true },
  { id: 'wiki', label: '[[ ]]', prefix: '[[', suffix: ']]', placeholder: '关联考点' },
  { id: 'todo', label: '待办', prefix: '- [ ] ', placeholder: '复习任务', block: true },
  { id: 'code', label: '</>', prefix: '```\n', suffix: '\n```', placeholder: '// 代码', block: true },
]

export function applyMobileMarkdownSnippet(
  content: string,
  snippet: Pick<MobileMarkdownSnippet, 'prefix' | 'suffix' | 'placeholder' | 'block'>
): string {
  const base = typeof content === 'string' ? content : ''
  const body = `${snippet.prefix}${snippet.placeholder ?? ''}${snippet.suffix ?? ''}`
  if (!base) return body

  if (snippet.block) {
    const sep = base.endsWith('\n\n') ? '' : base.endsWith('\n') ? '\n' : '\n\n'
    return `${base}${sep}${body}`
  }
  const sep = base.endsWith(' ') || base.endsWith('\n') ? '' : ' '
  return `${base}${sep}${body}`
}
