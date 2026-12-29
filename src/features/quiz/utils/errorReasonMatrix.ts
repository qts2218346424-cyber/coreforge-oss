export type ReasonCategoryKey = 'concept' | 'calculation' | 'reading' | 'formula' | 'approach' | 'other'

export interface ErrorMatrixInput {
  id: string
  subject?: string
  chapter?: string
  errorReason?: string
  status?: string
  wrongCount?: number
}

export interface ReasonBucketStat {
  key: ReasonCategoryKey
  label: string
  count: number
  sharePercent: number
  topSubjects: string[]
}

export interface ErrorReasonMatrixReport {
  totalErrors: number
  activeErrors: number
  masteredErrors: number
  masteryRate: number
  buckets: ReasonBucketStat[]
  primaryWeakness: ReasonBucketStat | null
  actionTips: string[]
}

const REASON_LABELS: Record<ReasonCategoryKey, string> = {
  concept: '概念理解',
  calculation: '计算失误',
  reading: '审题遗漏',
  formula: '公式定理',
  approach: '思路方法',
  other: '其他待标',
}

const REASON_TIPS: Record<ReasonCategoryKey, string> = {
  concept: '建议回到系统课堂重新梳理定义边界与反例，补齐底层第一性原理。',
  calculation: '建议草稿纸分区演算并在关键变形步骤执行反向代入验算。',
  reading: '建议圈画题干中的否定词、量纲单位与隐含前提条件。',
  formula: '建议将易混公式与适用条件转入闪卡，连续 3 天早晚快刷巩固。',
  approach: '建议对卡壳题提炼「题眼 → 切入招式」一页纸解题决策树。',
  other: '建议在复盘时补充具体错因标签，以便精准定位薄弱环节。',
}

export function classifyErrorReason(rawReason?: string): ReasonCategoryKey {
  const s = String(rawReason || '').trim()
  if (!s) return 'other'
  if (/概念|理解|混淆|定义/.test(s)) return 'concept'
  if (/计算|算错|粗心|符号|抄错/.test(s)) return 'calculation'
  if (/审题|遗漏|看错|忽略/.test(s)) return 'reading'
  if (/公式|定理|记忆|记错/.test(s)) return 'formula'
  if (/思路|方法|阻塞|不会|无从下手/.test(s)) return 'approach'
  return 'other'
}

export function analyzeErrorReasonMatrix(
  errors: readonly ErrorMatrixInput[]
): ErrorReasonMatrixReport {
  const list = Array.isArray(errors) ? errors : []
  const totalErrors = list.length
  const masteredErrors = list.filter((e) => e.status === 'mastered').length
  const activeErrors = totalErrors - masteredErrors
  const masteryRate = totalErrors > 0 ? Math.round((masteredErrors / totalErrors) * 100) : 0

  const countMap = new Map<ReasonCategoryKey, number>()
  const subjectMap = new Map<ReasonCategoryKey, Map<string, number>>()
  const allKeys: ReasonCategoryKey[] = ['concept', 'calculation', 'reading', 'formula', 'approach', 'other']
  for (const k of allKeys) {
    countMap.set(k, 0)
    subjectMap.set(k, new Map())
  }

  for (const err of list) {
    const key = classifyErrorReason(err.errorReason)
    countMap.set(key, (countMap.get(key) ?? 0) + 1)
    const subj = String(err.subject || '综合学科').trim() || '综合学科'
    const sMap = subjectMap.get(key)!
    sMap.set(subj, (sMap.get(subj) ?? 0) + 1)
  }

  const buckets: ReasonBucketStat[] = allKeys
    .map((key) => {
      const count = countMap.get(key) ?? 0
      const sharePercent = totalErrors > 0 ? Math.round((count / totalErrors) * 100) : 0
      const topSubjects = Array.from(subjectMap.get(key)!.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 3)
        .map(([s]) => s)
      return { key, label: REASON_LABELS[key], count, sharePercent, topSubjects }
    })
    .sort((a, b) => b.count - a.count)

  const primaryWeakness = totalErrors > 0 && buckets[0].count > 0 ? buckets[0] : null
  const actionTips: string[] = []
  if (!primaryWeakness) {
    actionTips.push('当前筛选范围内暂无错题记录，继续保持高效刷题节奏！')
  } else {
    actionTips.push(`首要失分归因为「${primaryWeakness.label}」（${primaryWeakness.count} 题，占 ${primaryWeakness.sharePercent}%）。${REASON_TIPS[primaryWeakness.key]}`)
    const second = buckets[1]
    if (second && second.count > 0) {
      actionTips.push(`次要关注「${second.label}」（${second.count} 题）：${REASON_TIPS[second.key]}`)
    }
  }

  return {
    totalErrors,
    activeErrors,
    masteredErrors,
    masteryRate,
    buckets,
    primaryWeakness,
    actionTips,
  }
}

export function buildErrorReasonMatrixMarkdown(report: ErrorReasonMatrixReport): string {
  const lines: string[] = [
    `# 错题错因归因矩阵复盘单`,
    ``,
    `- **错题总数**：${report.totalErrors} 题（待攻克 ${report.activeErrors} / 已掌握 ${report.masteredErrors}，掌握率 ${report.masteryRate}%）`,
    `- **首要薄弱归因**：${report.primaryWeakness ? `${report.primaryWeakness.label}（${report.primaryWeakness.sharePercent}%）` : '暂无'}`,
    ``,
    `## 六维错因分布`,
    ...report.buckets.map((b) => {
      const subj = b.topSubjects.length > 0 ? ` · 高发：${b.topSubjects.join('、')}` : ''
      return `- **${b.label}**：${b.count} 题（${b.sharePercent}%）${subj}`
    }),
    ``,
    `## 针对性纠偏建议`,
    ...report.actionTips.map((t) => `- ${t}`),
    ``,
  ]
  return lines.join('\n')
}
