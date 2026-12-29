export type StudyPhaseKey = 'foundation' | 'strengthen' | 'real_exam' | 'sprint'

export interface MilestonePhaseItem {
  key: StudyPhaseKey
  label: string
  daysAllocated: number
  startDate: string
  endDate: string
  focusSummary: string
  deliverables: string[]
}

export interface MilestonePlanReport {
  examDate: string
  today: string
  daysRemaining: number
  currentPhase: StudyPhaseKey
  phases: MilestonePhaseItem[]
}

function parseIsoDay(iso: string): Date {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
}

function addDays(base: Date, offset: number): string {
  const next = new Date(base.getTime() + offset * 86400000)
  return next.toISOString().slice(0, 10)
}

export function buildBackwardMilestones(
  examDateIso: string,
  todayIso: string = new Date().toISOString().slice(0, 10)
): MilestonePlanReport {
  const todayStr = todayIso.slice(0, 10)
  const examStr = examDateIso.slice(0, 10)
  const todayDate = parseIsoDay(todayStr)
  const examDate = parseIsoDay(examStr)
  const rawDiff = Math.floor((examDate.getTime() - todayDate.getTime()) / 86400000)
  const daysRemaining = Math.max(0, rawDiff)

  if (daysRemaining === 0) {
    return {
      examDate: examStr,
      today: todayStr,
      daysRemaining: 0,
      currentPhase: 'sprint',
      phases: [
        {
          key: 'sprint',
          label: '考前收官',
          daysAllocated: 0,
          startDate: todayStr,
          endDate: examStr,
          focusSummary: '保持心态平稳，核对准考证与高频公式卡片。',
          deliverables: ['准考证与文具核验', '错题本核心卡片速览'],
        },
      ],
    }
  }

  let ratios: Array<[StudyPhaseKey, number]>
  if (daysRemaining < 30) {
    ratios = [
      ['real_exam', 0.55],
      ['sprint', 0.45],
    ]
  } else if (daysRemaining < 60) {
    ratios = [
      ['strengthen', 0.3],
      ['real_exam', 0.45],
      ['sprint', 0.25],
    ]
  } else {
    ratios = [
      ['foundation', 0.35],
      ['strengthen', 0.3],
      ['real_exam', 0.25],
      ['sprint', 0.1],
    ]
  }

  const meta: Record<StudyPhaseKey, { label: string; focusSummary: string; deliverables: string[] }> = {
    foundation: {
      label: '基础夯实',
      focusSummary: '通读核心教材与系统课堂讲义，搭建知识框架与单词底座。',
      deliverables: ['完成主干课程一轮精读', '高频词汇过完首轮'],
    },
    strengthen: {
      label: '强化刷题',
      focusSummary: '专题题型突破与错题归因沉淀，提升解题熟练度与速度。',
      deliverables: ['专题题库达标并记录错因', '核心公式与概念转入闪卡'],
    },
    real_exam: {
      label: '真题模考',
      focusSummary: '严格限时套卷演练，复盘考场时间分配与丢分学科。',
      deliverables: ['近 10 年真题完整刷完', '输出 3+ 份模考节奏复盘'],
    },
    sprint: {
      label: '考前冲刺',
      focusSummary: '回归错题本与高频押题模板，保温手熟并调整作息。',
      deliverables: ['政治主观题/英语作文定稿背诵', '清零待攻克高频错题'],
    },
  }

  const phases: MilestonePhaseItem[] = []
  let allocatedSum = 0
  let cursorOffset = 0

  ratios.forEach(([key, ratio], idx) => {
    const isLast = idx === ratios.length - 1
    const days = isLast
      ? Math.max(1, daysRemaining - allocatedSum)
      : Math.max(1, Math.round(daysRemaining * ratio))
    const clampedDays = Math.min(days, Math.max(1, daysRemaining - allocatedSum))
    const startDate = addDays(todayDate, cursorOffset)
    const endDate = addDays(todayDate, cursorOffset + Math.max(0, clampedDays - 1))
    allocatedSum += clampedDays
    cursorOffset += clampedDays
    phases.push({
      key,
      label: meta[key].label,
      daysAllocated: clampedDays,
      startDate,
      endDate,
      focusSummary: meta[key].focusSummary,
      deliverables: meta[key].deliverables,
    })
  })

  return {
    examDate: examStr,
    today: todayStr,
    daysRemaining,
    currentPhase: phases[0].key,
    phases,
  }
}

export function buildMilestonePlanMarkdown(report: MilestonePlanReport): string {
  const lines: string[] = [
    `# 考研备考阶段里程碑倒排表`,
    ``,
    `- **规划起点**：${report.today}`,
    `- **目标初试日**：${report.examDate}（剩余 **${report.daysRemaining}** 天）`,
    ``,
    `## 阶段时间轴与交付目标`,
  ]
  for (const p of report.phases) {
    lines.push(`### ${p.label}（${p.startDate} ~ ${p.endDate} · ${p.daysAllocated} 天）`)
    lines.push(`- 重点：${p.focusSummary}`)
    for (const d of p.deliverables) {
      lines.push(`- [ ] ${d}`)
    }
    lines.push(``)
  }
  return lines.join('\n')
}
