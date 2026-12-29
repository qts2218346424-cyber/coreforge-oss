export type CountdownPhaseId = 'foundation' | 'reinforce' | 'sprint' | 'final' | 'exam_day'

export type CountdownUrgency = 'low' | 'medium' | 'high' | 'critical'

export interface SubjectAllocationItem {
  subject: string
  percent: number
  focus: string
}

export interface ExamCountdownStrategyPlan {
  phaseId: CountdownPhaseId
  phaseLabel: string
  urgency: CountdownUrgency
  daysRemaining: number
  targetLabel: string
  slogan: string
  targetFocusMinutes: number
  completedFocusMinutes: number
  focusProgressPct: number
  focusExceeded: boolean
  coreActions: string[]
  subjectAllocations: SubjectAllocationItem[]
}

interface PhaseDefinition {
  phaseId: CountdownPhaseId
  phaseLabel: string
  urgency: CountdownUrgency
  slogan: string
  targetFocusMinutes: number
  coreActions: string[]
  subjectAllocations: SubjectAllocationItem[]
}

const PHASE_DEFINITIONS: Record<CountdownPhaseId, PhaseDefinition> = {
  foundation: {
    phaseId: 'foundation',
    phaseLabel: '基础奠基期',
    urgency: 'low',
    slogan: '稳扎稳打搭建知识骨架，把核心概念与公式彻底吃透',
    targetFocusMinutes: 120,
    coreActions: [
      '精读当日核心章节讲义，整理不少于 1 条结构化双向链接笔记',
      '完成基础例题 15 道，确保解题步骤完整且无跳步盲区',
      '晚间用 20 分钟滚动复习到期闪卡，巩固高频基础概念',
    ],
    subjectAllocations: [
      { subject: '数学', percent: 40, focus: '高数与线代基础概念、定理推导与基础计算' },
      { subject: '专业课', percent: 30, focus: '通读核心教材框架，建立章节思维导图' },
      { subject: '英语', percent: 25, focus: '核心考纲词汇与长难句语法精析' },
      { subject: '政治', percent: 5, focus: '马原基础概念轻量化预热与常识浏览' },
    ],
  },
  reinforce: {
    phaseId: 'reinforce',
    phaseLabel: '强化突破期',
    urgency: 'medium',
    slogan: '按题型专题集中突破，拉高解题熟练度与错题转化率',
    targetFocusMinutes: 180,
    coreActions: [
      '完成 1 个重点题型专题训练（20–25 题），记录每题耗时与卡点',
      '将今日错题按六维错因归类，补齐对应知识点卡片',
      '完成 2 篇阅读精翻或长难句拆解，提炼同义替换表达',
    ],
    subjectAllocations: [
      { subject: '数学', percent: 35, focus: '题型专题强化、综合计算与解题套路沉淀' },
      { subject: '专业课', percent: 35, focus: '核心考点深挖、典型大题与高频专题演练' },
      { subject: '英语', percent: 20, focus: '真题阅读精读与干扰项规律复盘' },
      { subject: '政治', percent: 10, focus: '强化阶段选择考点串讲与高频易混辨析' },
    ],
  },
  sprint: {
    phaseId: 'sprint',
    phaseLabel: '真题冲刺期',
    urgency: 'high',
    slogan: '全真套卷卡表演练，以得分率为导向修补最后短板',
    targetFocusMinutes: 210,
    coreActions: [
      '按考试时间段完成 1 套历年真题或半套计时模考，严禁超时查阅',
      '逐题复盘失分点并更新错题本，提炼考场避坑清单',
      '打磨英语作文功能句模板与政治选择题高频命题陷阱',
    ],
    subjectAllocations: [
      { subject: '数学', percent: 30, focus: '近 15 年真题成套计时演练与二刷错题' },
      { subject: '专业课', percent: 35, focus: '真题套卷卡表作答与主观题规范表达' },
      { subject: '英语', percent: 15, focus: '大/小作文定稿输出与真题二刷控时' },
      { subject: '政治', percent: 20, focus: '冲刺选择题强化刷题与核心考点背诵' },
    ],
  },
  final: {
    phaseId: 'final',
    phaseLabel: '临考保温期',
    urgency: 'critical',
    slogan: '回归错题与高频采分点，保持手感并稳住考场节奏',
    targetFocusMinutes: 150,
    coreActions: [
      '优先默写政治主观题高频采分点与英语大小作文万能框架',
      '快速过一遍数学与专业课核心公式清单及历史高频错题',
      '按正式考试作息演练入考时间点，严控熬夜确保精力充沛',
    ],
    subjectAllocations: [
      { subject: '数学', percent: 25, focus: '保持计算手感，复盘公式清单与经典错题' },
      { subject: '专业课', percent: 30, focus: '核心名词解释、简答框架与高频题型保温' },
      { subject: '英语', percent: 15, focus: '默写作文定稿并保持阅读语感与时间分配' },
      { subject: '政治', percent: 30, focus: '主管分析题核心金句背诵与模拟卷选择复盘' },
    ],
  },
  exam_day: {
    phaseId: 'exam_day',
    phaseLabel: '决胜上岸日',
    urgency: 'critical',
    slogan: '沉着应战、颗粒归仓，把平时积累稳定转化为考场得分',
    targetFocusMinutes: 60,
    coreActions: [
      '核对准考证、身份证、文具与考场路线，提前 45 分钟到场',
      '考前仅浏览核心公式与作文框架，不碰偏题怪题以稳心态',
      '严格按先易后难节奏答题，卡壳立即标记跳过保住基本盘',
    ],
    subjectAllocations: [
      { subject: '数学', percent: 25, focus: '轻扫核心公式，避免考前高强度演算消耗' },
      { subject: '专业课', percent: 25, focus: '回顾答题规范与大题得分要点提示' },
      { subject: '英语', percent: 25, focus: '确认大小作文模板结构与答题卡填涂节奏' },
      { subject: '政治', percent: 25, focus: '复盘主观题开篇与分点作答格式要求' },
    ],
  },
}

function normalizeNonNegativeInt(value: unknown): number {
  const num = Number(value)
  if (!Number.isFinite(num) || num <= 0) return 0
  return Math.floor(num)
}

export function resolveCountdownPhaseId(daysRemaining: number): CountdownPhaseId {
  const safeDays = normalizeNonNegativeInt(daysRemaining)
  if (safeDays <= 0) return 'exam_day'
  if (safeDays <= 30) return 'final'
  if (safeDays <= 75) return 'sprint'
  if (safeDays <= 150) return 'reinforce'
  return 'foundation'
}

export function buildExamCountdownStrategy(input: {
  daysRemaining: number
  targetLabel?: string
  dailyFocusMinutes?: number
}): ExamCountdownStrategyPlan {
  const daysRemaining = normalizeNonNegativeInt(input.daysRemaining)
  const completedFocusMinutes = normalizeNonNegativeInt(input.dailyFocusMinutes)
  const phaseId = resolveCountdownPhaseId(daysRemaining)
  const def = PHASE_DEFINITIONS[phaseId]
  const rawPct = def.targetFocusMinutes > 0
    ? Math.round((completedFocusMinutes / def.targetFocusMinutes) * 100)
    : 0
  const focusProgressPct = Math.max(0, Math.min(100, rawPct))
  const focusExceeded = completedFocusMinutes > def.targetFocusMinutes

  return {
    phaseId,
    phaseLabel: def.phaseLabel,
    urgency: def.urgency,
    daysRemaining,
    targetLabel: (input.targetLabel || '考研初试目标').trim() || '考研初试目标',
    slogan: def.slogan,
    targetFocusMinutes: def.targetFocusMinutes,
    completedFocusMinutes,
    focusProgressPct,
    focusExceeded,
    coreActions: [...def.coreActions],
    subjectAllocations: def.subjectAllocations.map(item => ({ ...item })),
  }
}

export function exportCountdownStrategyMarkdown(plan: ExamCountdownStrategyPlan): string {
  const headerLines = [
    `# ${plan.targetLabel} · ${plan.phaseLabel}行动策略`,
    '',
    `- **距初试剩余**：${plan.daysRemaining} 天`,
    `- **当前阶段**：${plan.phaseLabel}`,
    `- **阶段口号**：${plan.slogan}`,
    `- **今日专注进度**：${plan.completedFocusMinutes} / ${plan.targetFocusMinutes} 分钟（${plan.focusProgressPct}%${plan.focusExceeded ? ' · 已超额达成' : ''}）`,
    '',
    '## 今日三项核心行动',
    '',
    ...plan.coreActions.map((action, idx) => `${idx + 1}. [ ] ${action}`),
    '',
    '## 学科黄金时间配比',
    '',
    '| 学科 | 建议占比 | 当前主攻方向 |',
    '| --- | ---: | --- |',
    ...plan.subjectAllocations.map(item => `| ${item.subject} | ${item.percent}% | ${item.focus} |`),
    '',
  ]
  return headerLines.join('\n')
}
