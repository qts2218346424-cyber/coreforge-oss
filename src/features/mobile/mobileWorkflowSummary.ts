/**
 * 移动端工作流快捷入口预设与筛选引擎（纯函数）
 */

export interface WorkflowQuickPreset {
  id: string
  label: string
  desc: string
  priority: 'high' | 'normal'
}

export const MOBILE_WORKFLOW_PRESETS: ReadonlyArray<WorkflowQuickPreset> = [
  { id: 'audit', label: '健康体检', desc: '快速扫描孤岛与断裂双链', priority: 'high' },
  { id: 'compile', label: '知识编译', desc: '按考纲聚合笔记索引页', priority: 'high' },
  { id: 'repair', label: '链接修复', desc: '清理无效 wikilink 引用', priority: 'normal' },
  { id: 'tags', label: '标签规范', desc: '统一章节与学科标签命名', priority: 'normal' },
]

export function filterWorkflowPresets(
  presets: ReadonlyArray<WorkflowQuickPreset>,
  query: string
): WorkflowQuickPreset[] {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return [...presets]
  return presets.filter(
    (p) =>
      p.label.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
  )
}

export function countHighPriorityPresets(
  presets: ReadonlyArray<WorkflowQuickPreset>
): number {
  return presets.filter((p) => p.priority === 'high').length
}
