/**
 * 移动端 UI 质量与防溢出审计规则引擎（纯函数）
 */

export type AuditSeverity = 'pass' | 'warn' | 'fail'

export interface TouchTargetAuditResult {
  passed: boolean
  severity: AuditSeverity
  widthGapPx: number
  heightGapPx: number
  message: string
}

export interface InputFontAuditResult {
  passed: boolean
  severity: AuditSeverity
  fontSizePx: number
  willAutoZoomOnIos: boolean
  message: string
}

export interface OverflowAuditResult {
  hasOverflow: boolean
  severity: AuditSeverity
  overflowPx: number
  message: string
}

export interface MobileAuditSummary {
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  issueCount: number
  suggestions: string[]
}

export function auditTouchTarget(
  rect: { width: number; height: number },
  minSize = 44
): TouchTargetAuditResult {
  const safeMin = Math.max(24, Number.isFinite(minSize) ? minSize : 44)
  const w = Number.isFinite(rect.width) ? Math.max(0, rect.width) : 0
  const h = Number.isFinite(rect.height) ? Math.max(0, rect.height) : 0
  const widthGapPx = Math.max(0, Math.round((safeMin - w) * 10) / 10)
  const heightGapPx = Math.max(0, Math.round((safeMin - h) * 10) / 10)
  const maxGap = Math.max(widthGapPx, heightGapPx)

  if (maxGap === 0) {
    return {
      passed: true,
      severity: 'pass',
      widthGapPx: 0,
      heightGapPx: 0,
      message: '触控热区达标',
    }
  }
  const severity: AuditSeverity = maxGap <= 8 ? 'warn' : 'fail'
  return {
    passed: false,
    severity,
    widthGapPx,
    heightGapPx,
    message: `触控热区偏小（宽缺 ${widthGapPx}px，高缺 ${heightGapPx}px），建议至少 ${safeMin}×${safeMin}px`,
  }
}

export function auditMobileInputFontSize(fontSizePx: number): InputFontAuditResult {
  const size = Number.isFinite(fontSizePx) ? Math.max(0, fontSizePx) : 0
  const willAutoZoomOnIos = size < 16
  if (!willAutoZoomOnIos) {
    return {
      passed: true,
      severity: 'pass',
      fontSizePx: size,
      willAutoZoomOnIos: false,
      message: '输入字号达标，不会触发 iOS 聚焦放大',
    }
  }
  return {
    passed: false,
    severity: size >= 14 ? 'warn' : 'fail',
    fontSizePx: size,
    willAutoZoomOnIos: true,
    message: `输入字号 ${size}px 小于 16px，iOS Safari 聚焦时可能强制缩放页面`,
  }
}

export function auditHorizontalOverflow(
  scrollWidth: number,
  clientWidth: number,
  tolerancePx = 1
): OverflowAuditResult {
  const sw = Number.isFinite(scrollWidth) ? Math.max(0, scrollWidth) : 0
  const cw = Number.isFinite(clientWidth) ? Math.max(0, clientWidth) : 0
  const tol = Number.isFinite(tolerancePx) ? Math.max(0, tolerancePx) : 1
  const rawOverflow = Math.max(0, Math.round((sw - cw) * 10) / 10)
  const hasOverflow = rawOverflow > tol
  if (!hasOverflow) {
    return {
      hasOverflow: false,
      severity: 'pass',
      overflowPx: 0,
      message: '无横向溢出',
    }
  }
  return {
    hasOverflow: true,
    severity: rawOverflow > 16 ? 'fail' : 'warn',
    overflowPx: rawOverflow,
    message: `检测到 ${rawOverflow}px 横向溢出，请检查公式/代码块/表格或固定宽度容器`,
  }
}

export function buildMobileAuditSummary(input: {
  touchTargets: Array<{ width: number; height: number }>
  inputFontSizesPx: number[]
  scrollWidth: number
  clientWidth: number
}): MobileAuditSummary {
  const suggestions: string[] = []
  let penalty = 0
  let issueCount = 0

  const failingTargets = input.touchTargets
    .map((r) => auditTouchTarget(r))
    .filter((r) => !r.passed)
  if (failingTargets.length > 0) {
    issueCount += failingTargets.length
    penalty += Math.min(40, failingTargets.length * 8)
    suggestions.push(`扩大 ${failingTargets.length} 个过小按钮的触控热区至至少 44×44px`)
  }

  const smallInputs = input.inputFontSizesPx
    .map((s) => auditMobileInputFontSize(s))
    .filter((r) => !r.passed)
  if (smallInputs.length > 0) {
    issueCount += smallInputs.length
    penalty += Math.min(30, smallInputs.length * 10)
    suggestions.push(`将 ${smallInputs.length} 个输入框字号提升至 16px，避免 iOS 自动缩放`)
  }

  const overflow = auditHorizontalOverflow(input.scrollWidth, input.clientWidth)
  if (overflow.hasOverflow) {
    issueCount += 1
    penalty += overflow.severity === 'fail' ? 35 : 15
    suggestions.push(overflow.message)
  }

  const score = Math.max(0, Math.min(100, 100 - penalty))
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D'
  return { score, grade, issueCount, suggestions }
}
