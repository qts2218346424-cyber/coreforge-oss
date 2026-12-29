export interface RubricPointDef {
  id: string
  label: string
  weight: number
  keywords: string[]
}

export interface PoliticsRubricPrompt {
  id: string
  subject: string
  title: string
  question: string
  maxScore: number
  rubricPoints: RubricPointDef[]
}

export interface RubricPointEvaluation {
  id: string
  label: string
  weight: number
  matched: boolean
  hitKeyword?: string
}

export interface SubjectiveEvaluationResult {
  earnedScore: number
  maxScore: number
  coveragePercent: number
  hitPoints: RubricPointEvaluation[]
  missingPoints: RubricPointEvaluation[]
  hasStructuredBullets: boolean
  suggestions: string[]
}

export const POLITICS_RUBRIC_PROMPTS: readonly PoliticsRubricPrompt[] = [
  {
    id: 'mayuan_contradiction',
    subject: '马原',
    title: '矛盾普遍性与特殊性辩证关系',
    question: '结合我国高质量发展实践，说明矛盾的普遍性与特殊性辩证关系及其方法论意义。',
    maxScore: 10,
    rubricPoints: [
      { id: 'p1', label: '普遍性与特殊性相互联结', weight: 3, keywords: ['相互联结', '普遍性寓于特殊性', '共性寓于个性', '寓于'] },
      { id: 'p2', label: '矛盾具有特殊性须具体问题具体分析', weight: 3, keywords: ['具体问题具体分析', '因地制宜', '特殊性'] },
      { id: 'p3', label: '在一定条件下相互转化', weight: 2, keywords: ['相互转化', '转化'] },
      { id: 'p4', label: '结合中国式现代化/马克思主义中国化实践', weight: 2, keywords: ['中国化', '现代化', '高质量发展', '新质生产力'] },
    ],
  },
  {
    id: 'shigang_modernization',
    subject: '史纲',
    title: '中国式现代化的历史逻辑',
    question: '为什么说中国式现代化是历史和人民的选择？',
    maxScore: 10,
    rubricPoints: [
      { id: 'p1', label: '近代旧道路探索均告失败', weight: 2, keywords: ['洋务', '戊戌', '辛亥', '失败', '半殖民地'] },
      { id: 'p2', label: '中国共产党领导是根本保证', weight: 3, keywords: ['党的领导', '中国共产党', '领导'] },
      { id: 'p3', label: '立足国情与人民为中心', weight: 3, keywords: ['人民', '国情', '共同富裕', '人口规模'] },
      { id: 'p4', label: '打破西方现代化单一模式', weight: 2, keywords: ['西方', '新形态', '和平发展', '独特'] },
    ],
  },
  {
    id: 'maozhongte_reform',
    subject: '毛中特/新思想',
    title: '全面深化改革与制度优势',
    question: '简述新时代全面深化改革为什么必须坚持问题导向与系统观念。',
    maxScore: 10,
    rubricPoints: [
      { id: 'p1', label: '改革开放是决定当代中国命运的关键一招', weight: 2, keywords: ['关键一招', '决定', '动力'] },
      { id: 'p2', label: '坚持问题导向破除体制机制障碍', weight: 3, keywords: ['问题导向', '体制机制', '障碍', '痛点'] },
      { id: 'p3', label: '坚持系统观念统筹协调', weight: 3, keywords: ['系统观念', '统筹', '协调', '整体'] },
      { id: 'p4', label: '坚持以人民为中心与制度完善', weight: 2, keywords: ['人民', '获得感', '制度', '治理体系'] },
    ],
  },
  {
    id: 'sixiu_law_ideal',
    subject: '思修法治',
    title: '青年理想信念与法治精神',
    question: '当代青年应如何在实现民族复兴伟业中践行社会主义核心价值观与法治素养？',
    maxScore: 10,
    rubricPoints: [
      { id: 'p1', label: '坚定理想信念厚植家国情怀', weight: 3, keywords: ['理想信念', '爱国', '复兴', '个人理想'] },
      { id: 'p2', label: '自觉践行社会主义核心价值观', weight: 2, keywords: ['核心价值观', '修德', '明辨', '笃实'] },
      { id: 'p3', label: '增强法治思维与尊法学法守法用法', weight: 3, keywords: ['法治思维', '尊法', '守法', '宪法', '权利义务'] },
      { id: 'p4', label: '落实到日常学习与实践行动', weight: 2, keywords: ['实践', '行动', '奋斗', '担当'] },
    ],
  },
  {
    id: 'dangdai_community',
    subject: '当代世界经济与政治',
    title: '构建人类命运共同体',
    question: '阐述中国提出构建人类命运共同体理念的时代价值与实践路径。',
    maxScore: 10,
    rubricPoints: [
      { id: 'p1', label: '回应百年变局与全球治理赤字', weight: 2, keywords: ['百年变局', '治理赤字', '和平赤字', '挑战'] },
      { id: 'p2', label: '共商共建共享的全球治理观', weight: 3, keywords: ['共商共建共享', '多边主义', '合作共赢'] },
      { id: 'p3', label: '三大全球倡议与一带一路实践', weight: 3, keywords: ['一带一路', '全球发展倡议', '全球安全倡议', '文明倡议'] },
      { id: 'p4', label: '顺应和平发展合作共赢时代潮流', weight: 2, keywords: ['和平发展', '潮流', '全人类共同价值'] },
    ],
  },
]

export function evaluateSubjectiveAnswer(
  prompt: PoliticsRubricPrompt,
  answerText: string
): SubjectiveEvaluationResult {
  const text = String(answerText || '').trim()
  const hasStructuredBullets = /(首先|其次|再次|第一|第二|第三|①|②|③|\(\d\)|\d\.)/.test(text)

  const hitPoints: RubricPointEvaluation[] = []
  const missingPoints: RubricPointEvaluation[] = []
  let earnedScore = 0

  for (const rp of prompt.rubricPoints) {
    const matchedKw = rp.keywords.find((kw) => text.includes(kw))
    const evalItem: RubricPointEvaluation = {
      id: rp.id,
      label: rp.label,
      weight: rp.weight,
      matched: Boolean(matchedKw),
      hitKeyword: matchedKw,
    }
    if (matchedKw) {
      earnedScore += rp.weight
      hitPoints.push(evalItem)
    } else {
      missingPoints.push(evalItem)
    }
  }

  const maxScore = prompt.maxScore || 10
  const coveragePercent = maxScore > 0 ? Math.min(100, Math.round((earnedScore / maxScore) * 100)) : 0

  const suggestions: string[] = []
  if (!text) {
    suggestions.push('建议先采用「原理/定性 + 材料结合 + 行动落点」三段式分点作答。')
  } else {
    if (!hasStructuredBullets) {
      suggestions.push('未检测到明显分点标记，考场建议用「第一、第二、第三」或「①②③」提高阅卷效率。')
    }
    if (missingPoints.length > 0) {
      suggestions.push(`仍漏答 ${missingPoints.length} 个核心采分点：${missingPoints.map((m) => m.label).join('、')}。`)
    } else {
      suggestions.push('全部核心采分点均已命中，可进一步精炼书面政论表达与材料引用。')
    }
  }

  return {
    earnedScore,
    maxScore,
    coveragePercent,
    hitPoints,
    missingPoints,
    hasStructuredBullets,
    suggestions,
  }
}

export function buildSubjectiveGraderMarkdown(
  prompt: PoliticsRubricPrompt,
  answerText: string,
  result: SubjectiveEvaluationResult
): string {
  const lines: string[] = [
    `# 考研政治主观题采分点自测复盘 · ${prompt.title}`,
    ``,
    `- **科目**：${prompt.subject}`,
    `- **预估得分**：${result.earnedScore} / ${result.maxScore}（覆盖率 ${result.coveragePercent}%）`,
    `- **分点规范性**：${result.hasStructuredBullets ? '已使用清晰分点' : '建议补充编号分点'}`,
    ``,
    `## 采分点核对`,
    ...result.hitPoints.map((p) => `- [x] **${p.label}**（+${p.weight}分，命中：\`${p.hitKeyword}\`）`),
    ...result.missingPoints.map((p) => `- [ ] **${p.label}**（漏答 -${p.weight}分）`),
    ``,
    `## 我的自测作答`,
    answerText.trim() || '（空）',
    ``,
  ]
  return lines.join('\n')
}
