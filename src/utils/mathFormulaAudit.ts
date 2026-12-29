export interface FormulaSnippet {
  id: string
  category: '高等数学' | '线性代数' | '概率统计' | '计算机 408'
  title: string
  latex: string
  description: string
}

export interface FormulaIssue {
  line: number
  severity: 'error' | 'warning'
  message: string
  snippet: string
}

export interface MathFormulaAuditReport {
  inlineCount: number
  blockCount: number
  totalCount: number
  issues: FormulaIssue[]
  isClean: boolean
}

export const KAOYAN_FORMULA_SNIPPETS: readonly FormulaSnippet[] = [
  { id: 'f_lim', category: '高等数学', title: '重要极限', latex: '$$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$$', description: '等价无穷小替换基础' },
  { id: 'f_taylor', category: '高等数学', title: '泰勒展开通式', latex: '$$f(x) = \\sum_{n=0}^{m} \\frac{f^{(n)}(x_0)}{n!}(x - x_0)^n + o((x - x_0)^m)$$', description: '求极限与不等式证明核心工具' },
  { id: 'f_ibp', category: '高等数学', title: '分部积分公式', latex: '$$\\int u \\, dv = uv - \\int v \\, du$$', description: '反对幂指三选 u 口诀' },
  { id: 'f_lhopital', category: '高等数学', title: '洛必达法则', latex: '$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}$$', description: '适用于 0/0 与 ∞/∞ 未定式' },
  { id: 'f_newton', category: '高等数学', title: '牛顿-莱布尼茨', latex: '$$\\int_a^b f(x)\\,dx = F(b) - F(a)$$', description: '定积分基本定理' },
  { id: 'f_eig', category: '线性代数', title: '特征值定义', latex: '$$A\\alpha = \\lambda\\alpha, \\quad |\\lambda E - A| = 0$$', description: '求特征值与特征向量' },
  { id: 'f_det2', category: '线性代数', title: '矩阵可逆伴随关系', latex: '$$A^{-1} = \\frac{1}{|A|} A^*$$', description: '|A| ≠ 0 时成立' },
  { id: 'f_quad', category: '线性代数', title: '二次型标准形', latex: '$$f(x) = x^T A x = y^T \\Lambda y$$', description: '正交变换化标准形' },
  { id: 'f_bayes', category: '概率统计', title: '贝叶斯公式', latex: '$$P(B_i \\mid A) = \\frac{P(B_i)P(A \\mid B_i)}{\\sum_{j=1}^n P(B_j)P(A \\mid B_j)}$$', description: '由果溯因条件概率' },
  { id: 'f_normal', category: '概率统计', title: '正态分布密度', latex: '$$f(x) = \\frac{1}{\\sqrt{2\\pi}\\sigma} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$$', description: 'X ~ N(μ, σ²)' },
  { id: 'f_var', category: '概率统计', title: '方差展开式', latex: '$$D(X) = E(X^2) - [E(X)]^2$$', description: '高频计算变形' },
  { id: 'f_master', category: '计算机 408', title: '主定理递推式', latex: '$$T(n) = aT\\left(\\frac{n}{b}\\right) + f(n)$$', description: '分治算法时间复杂度分析' },
]

function countBracesBalance(expr: string): number {
  let balance = 0
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i]
    if (ch === '\\') {
      i += 1
      continue
    }
    if (ch === '{') balance += 1
    else if (ch === '}') balance -= 1
  }
  return balance
}

export function auditMarkdownFormulas(markdown: string): MathFormulaAuditReport {
  const lines = String(markdown || '').split(/\r?\n/)
  const issues: FormulaIssue[] = []
  let inlineCount = 0
  let blockCount = 0
  let inFence = false
  let inBlockMath = false
  let blockStartLine = 0
  let blockBuffer = ''

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const lineNo = i + 1
    if (/^\s*(```|~~~)/.test(raw)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const line = raw.replace(/`[^`]*`/g, '')

    // 单行内完整的 $$...$$
    if (!inBlockMath) {
      const sameLineBlockMatches = line.match(/\$\$[\s\S]*?\$\$/g)
      if (sameLineBlockMatches) {
        for (const m of sameLineBlockMatches) {
          blockCount += 1
          const inner = m.slice(2, -2)
          if (countBracesBalance(inner) !== 0) {
            issues.push({ line: lineNo, severity: 'error', message: '块级公式花括号 { } 不配对', snippet: m.slice(0, 60) })
          }
          if (/\\frac(?![^{]*\{[^{}]*\}\s*\{)/.test(inner)) {
            issues.push({ line: lineNo, severity: 'warning', message: '\\frac 可能缺少分子/分母花括号参数', snippet: m.slice(0, 60) })
          }
        }
      }
      const withoutSameLine = line.replace(/\$\$[\s\S]*?\$\$/g, '')

      if (withoutSameLine.includes('$$')) {
        inBlockMath = true
        blockStartLine = lineNo
        blockBuffer = withoutSameLine.split('$$').slice(1).join('$$')
        continue
      }

      // 统计行内 $...$（排除转义 \$）
      const unescaped = withoutSameLine.replace(/\\\$/g, '')
      const dollarPositions: number[] = []
      for (let c = 0; c < unescaped.length; c++) {
        if (unescaped[c] === '$') dollarPositions.push(c)
      }
      if (dollarPositions.length % 2 !== 0) {
        issues.push({
          line: lineNo,
          severity: 'error',
          message: '行内公式 $ 定界符未成对闭合',
          snippet: raw.trim().slice(0, 60),
        })
      } else {
        for (let k = 0; k < dollarPositions.length; k += 2) {
          const inner = unescaped.slice(dollarPositions[k] + 1, dollarPositions[k + 1])
          inlineCount += 1
          if (countBracesBalance(inner) !== 0) {
            issues.push({
              line: lineNo,
              severity: 'error',
              message: '行内公式花括号 { } 不配对',
              snippet: `$${inner}$`.slice(0, 60),
            })
          }
        }
      }
    } else {
      if (line.includes('$$')) {
        blockBuffer += '\n' + line.split('$$')[0]
        blockCount += 1
        if (countBracesBalance(blockBuffer) !== 0) {
          issues.push({
            line: blockStartLine,
            severity: 'error',
            message: '多行块级公式花括号 { } 不配对',
            snippet: blockBuffer.trim().slice(0, 60),
          })
        }
        inBlockMath = false
        blockBuffer = ''
      } else {
        blockBuffer += '\n' + line
      }
    }
  }

  if (inBlockMath) {
    issues.push({
      line: blockStartLine,
      severity: 'error',
      message: '块级公式 $$ 直到文末仍未闭合',
      snippet: blockBuffer.trim().slice(0, 60) || '$$',
    })
  }

  return {
    inlineCount,
    blockCount,
    totalCount: inlineCount + blockCount,
    issues,
    isClean: issues.length === 0,
  }
}

export function filterFormulaSnippets(
  query: string,
  category = '全部'
): FormulaSnippet[] {
  const q = String(query || '').trim().toLowerCase()
  return KAOYAN_FORMULA_SNIPPETS.filter((item) => {
    if (category && category !== '全部' && item.category !== category) return false
    if (!q) return true
    return `${item.title} ${item.category} ${item.description} ${item.latex}`.toLowerCase().includes(q)
  })
}
