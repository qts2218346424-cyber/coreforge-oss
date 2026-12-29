export interface NoteTemplateItem {
  id: string
  name: string
  subject: string
  description: string
  content: string
}

export const KAOYAN_NOTE_TEMPLATES: NoteTemplateItem[] = [
  {
    id: '408-mistake',
    name: '408 错题深度复盘',
    subject: '计算机 408',
    description: '考点定位、错因剖析、核心伪代码/图解与避坑口诀',
    content: [
      '## 考点定位',
      '- **科目模块**：数据结构 / 计组 / 操作系统 / 计网',
      '- **真题来源**：',
      '- **错因类型**：概念混淆 / 边界遗漏 / 计算失误 / 审题偏差',
      '',
      '## 原题核心条件与错解回顾',
      '> 记录当时的错误思路，标出关键转折点。',
      '',
      '## 正确推导与核心代码',
      '```c',
      '// 在此记录核心算法骨架或关键公式',
      '```',
      '',
      '## 避坑口诀',
      '- ',
    ].join('\n'),
  },
  {
    id: 'math-theorem',
    name: '数学定理与题型推导',
    subject: '考研数学',
    description: '定理前提条件、证明骨架、典型例题与易错反例',
    content: [
      '## 定理 / 公式陈述',
      '$$',
      '',
      '$$',
      '',
      '## 成立前提与适用边界',
      '- 条件 1：',
      '- 条件 2：',
      '',
      '## 证明骨架',
      '1. 构造辅助函数 / 变形：',
      '2. 关键放缩 / 定理引用：',
      '',
      '## 典型例题与易错反例',
      '- **经典母题**：',
      '- **易错反例**：',
    ].join('\n'),
  },
  {
    id: 'english-sentence',
    name: '英语长难句与阅读精析',
    subject: '考研英语',
    description: '原句意群切分、主干提取、核心词汇与干扰项拆解',
    content: [
      '## 原句摘录',
      '> ',
      '',
      '## 意群切分与主干提取',
      '- **主干**：',
      '- **修饰成分**：定语从句 / 状语从句 / 插入语',
      '',
      '## 精准译文',
      '',
      '## 核心词汇与同义替换',
      '| 词汇 | 语境释义 | 同义替换 |',
      '| :--- | :--- | :--- |',
      '|  |  |  |',
      '',
      '## 阅读干扰项特征',
      '- 偷换概念 / 过度推断 / 因果倒置：',
    ].join('\n'),
  },
  {
    id: 'politics-topic',
    name: '政治史纲与分析题专题',
    subject: '考研政治',
    description: '时间轴线索、核心论断背诵与主观题采分要点',
    content: [
      '## 专题时间线',
      '| 时间 | 关键事件 / 会议 | 历史意义 |',
      '| :--- | :--- | :--- |',
      '|  |  |  |',
      '',
      '## 核心论断（帽子词）',
      '- ',
      '',
      '## 分析题采分点模板',
      '1. **原理定位**：',
      '2. **结合材料**：',
      '3. **青年担当 / 实践启示**：',
    ].join('\n'),
  },
  {
    id: 'cornell-note',
    name: 'Cornell 康奈尔复习法',
    subject: '通用方法',
    description: '左侧自测线索栏、主体笔记区与底部 3 句总结',
    content: [
      '## 自测线索与核心问题',
      '- [ ] Q1：',
      '- [ ] Q2：',
      '',
      '## 主体笔记区',
      '',
      '## 底部 3 句话总结',
      '1. ',
      '2. ',
      '3. ',
    ].join('\n'),
  },
]

function escapeCell(raw: string): string {
  return String(raw || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim()
}

export function generateMarkdownTable(
  rows: number,
  cols: number,
  headers?: string[]
): string {
  const safeRows = Math.max(1, Math.min(20, Math.round(Number(rows) || 1)))
  const safeCols = Math.max(1, Math.min(10, Math.round(Number(cols) || 1)))

  const headerCells = Array.from({ length: safeCols }, (_, idx) => {
    const custom = headers?.[idx] ? escapeCell(headers[idx]) : ''
    return custom || `列 ${idx + 1}`
  })
  const separatorCells = Array.from({ length: safeCols }, () => ':---')
  const bodyRows = Array.from({ length: safeRows }, (_, rIdx) => {
    const cells = Array.from({ length: safeCols }, (_, cIdx) => `内容 ${rIdx + 1}-${cIdx + 1}`)
    return `| ${cells.join(' | ')} |`
  })

  return [
    `| ${headerCells.join(' | ')} |`,
    `| ${separatorCells.join(' | ')} |`,
    ...bodyRows,
  ].join('\n')
}
