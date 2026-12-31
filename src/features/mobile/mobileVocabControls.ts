export type MobileVocabTabKey =
  | 'review'
  | 'palette'
  | 'browse'
  | 'stats'
  | 'relations'
  | 'import'

export interface MobileVocabTabItem {
  key: MobileVocabTabKey
  shortLabel: string
  hint: string
}

export interface VocabTabProgress {
  index: number
  total: number
  percent: number
}

export const MOBILE_VOCAB_TABS: readonly MobileVocabTabItem[] = [
  { key: 'review', shortLabel: '斩词', hint: '每日间隔复习与拼写特训' },
  { key: 'palette', shortLabel: '色谱', hint: '五阶记忆深度与高频词根' },
  { key: 'browse', shortLabel: '词库', hint: '检索大纲词汇与例句' },
  { key: 'stats', shortLabel: '统计', hint: '追踪复习曲线与正确率' },
  { key: 'relations', shortLabel: '图谱', hint: '词根词缀衍生网络' },
  { key: 'import', shortLabel: '导入', hint: '批量导入自定义词表' },
]

export function getNextVocabTab(
  current: MobileVocabTabKey,
  direction: 'prev' | 'next',
): MobileVocabTabKey {
  const total = MOBILE_VOCAB_TABS.length
  const currentIdx = MOBILE_VOCAB_TABS.findIndex((t) => t.key === current)
  const safeIdx = currentIdx >= 0 ? currentIdx : 0
  const delta = direction === 'next' ? 1 : -1
  const nextIdx = (safeIdx + delta + total) % total
  return MOBILE_VOCAB_TABS[nextIdx].key
}

export function getVocabTabProgress(current: MobileVocabTabKey): VocabTabProgress {
  const total = MOBILE_VOCAB_TABS.length
  const idx = MOBILE_VOCAB_TABS.findIndex((t) => t.key === current)
  const safeIdx = idx >= 0 ? idx : 0
  const percent = Math.round(((safeIdx + 1) / total) * 100)
  return {
    index: safeIdx,
    total,
    percent,
  }
}

export function resolveVocabTabHint(current: MobileVocabTabKey): string {
  return MOBILE_VOCAB_TABS.find((t) => t.key === current)?.hint ?? MOBILE_VOCAB_TABS[0].hint
}
