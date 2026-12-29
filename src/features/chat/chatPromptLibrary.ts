export interface PromptVariableDef {
  key: string
  label: string
  placeholder: string
}

export interface TutorPromptTemplate {
  id: string
  category: '通用学习' | '计算机 408' | '考研数学' | '考研英语' | '考研政治' | '复试备考'
  title: string
  template: string
  variables: PromptVariableDef[]
}

export const TUTOR_PROMPT_TEMPLATES: readonly TutorPromptTemplate[] = [
  {
    id: 'feynman_explain',
    category: '通用学习',
    title: '费曼学习法讲透概念',
    template: '请用零基础也能听懂的生活比方，按「本质定义 → 直观类比 → 常见误区 → 1 道自测小题」四步帮我彻底讲透【{{subject}}】中的「{{topic}}」。',
    variables: [{ key: 'subject', label: '学科', placeholder: '如：操作系统' }, { key: 'topic', label: '知识点', placeholder: '如：死锁的四个必要条件' }],
  },
  {
    id: 'mistake_root_cause',
    category: '通用学习',
    title: '错题深度归因与变式',
    template: '我在做【{{subject}}】关于「{{topic}}」的题目时总是出错。请帮我拆解高频命题陷阱，总结一条可考场秒用的决策规则，并出 1 道同类变式题让我练习。',
    variables: [{ key: 'subject', label: '学科', placeholder: '如：高等数学' }, { key: 'topic', label: '易错点', placeholder: '如：变限积分求导' }],
  },
  {
    id: 'cs408_complexity',
    category: '计算机 408',
    title: '算法思路与复杂度拆解',
    template: '请针对 408 数据结构题「{{topic}}」，依次给出：暴力解法、最优解法、关键边界条件、时间/空间复杂度分析及手写核心伪代码。',
    variables: [{ key: 'topic', label: '算法/数据结构', placeholder: '如：Dijkstra 最短路径' }],
  },
  {
    id: 'cs408_compare',
    category: '计算机 408',
    title: '易混概念横向对比表',
    template: '请用 Markdown 表格横向对比 408 中的「{{topic}}」，包含原理、适用场景、开销对比与历年真题高频考法。',
    variables: [{ key: 'topic', label: '对比组合', placeholder: '如：进程 vs 线程 vs 协程' }],
  },
  {
    id: 'math_multi_sol',
    category: '考研数学',
    title: '高数大题一题多解',
    template: '请用至少两种不同思路（如常规法 + 技巧法）解答这道关于「{{topic}}」的问题，并指出考场上哪种方法最稳妥不易算错：{{detail}}',
    variables: [{ key: 'topic', label: '题型', placeholder: '如：中值定理证明' }, { key: 'detail', label: '题目内容', placeholder: '粘贴题干...' }],
  },
  {
    id: 'math_condition',
    category: '考研数学',
    title: '定理前提反例雷达',
    template: '请列出考研数学「{{topic}}」定理的全部成立前提，并为每一个被破坏的前提给出一个经典反例，防止我掉进概念单选题陷阱。',
    variables: [{ key: 'topic', label: '定理名称', placeholder: '如：洛必达法则 / 泰勒公式' }],
  },
  {
    id: 'eng_long_sentence',
    category: '考研英语',
    title: '长难句主干切分与译文',
    template: '请逐层拆分下面这句考研英语长难句的「主谓宾主干 / 从句修饰 / 逻辑连接词」，并给出直译与信达雅考场意译：\n{{sentence}}',
    variables: [{ key: 'sentence', label: '英文长难句', placeholder: '粘贴长难句...' }],
  },
  {
    id: 'eng_essay_upgrade',
    category: '考研英语',
    title: '作文句式高阶润色',
    template: '请将我这段考研英语作文按考纲高分标准润色，列出 3 处最值得替换的词汇/句式升级及原因：\n{{draft}}',
    variables: [{ key: 'draft', label: '作文片段', placeholder: '粘贴英文草稿...' }],
  },
  {
    id: 'pol_subjective_expand',
    category: '考研政治',
    title: '政治主观题踩点扩写',
    template: '请围绕考研政治「{{topic}}」分析题考点，按「核心原理定性 → 结合材料过渡 → 当代意义/青年做法」给出规范的分点背诵答案。',
    variables: [{ key: 'topic', label: '分析题主题', placeholder: '如：新质生产力与高质量发展' }],
  },
  {
    id: 'retest_mock_qa',
    category: '复试备考',
    title: '复试导师压力追问模拟',
    template: '请你扮演严格但友善的【{{major}}】考研复试导师，围绕我的背景「{{topic}}」连续提出 3 个层层递进的专业追问，并附每题的加分回答框架。',
    variables: [{ key: 'major', label: '报考专业', placeholder: '如：计算机技术' }, { key: 'topic', label: '项目/方向', placeholder: '如：毕业设计分布式缓存' }],
  },
]

export function renderPromptTemplate(
  template: string,
  values: Record<string, string>
): string {
  return String(template || '').replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const val = String(values?.[key] ?? '').trim()
    return val || `[待填:${key}]`
  })
}

export function filterPromptTemplates(
  query: string,
  category = '全部'
): TutorPromptTemplate[] {
  const q = String(query || '').trim().toLowerCase()
  return TUTOR_PROMPT_TEMPLATES.filter((t) => {
    if (category && category !== '全部' && t.category !== category) return false
    if (!q) return true
    return `${t.title} ${t.category} ${t.template}`.toLowerCase().includes(q)
  })
}
