export type DiagnosticCheckStatus = 'ok' | 'warn' | 'missing'

export interface DiagnosticCheckItem {
  id: string
  label: string
  status: DiagnosticCheckStatus
  detail: string
  suggestion?: string
}

export interface SettingsDiagnosticInput {
  vaultConfigured: boolean
  aiConfigured: boolean
  endpointCount: number
  proxyConfigured: boolean
  examProfileConfigured: boolean
  examProfileSummary?: string
  isStandalone: boolean
  rawSettings?: unknown
}

export interface SettingsDiagnosticReport {
  readinessPercent: number
  okCount: number
  warnCount: number
  missingCount: number
  checks: DiagnosticCheckItem[]
  redactedSummary: Record<string, unknown>
  generatedAt: string
}

const SENSITIVE_KEY_RE = /(key|token|secret|password|passwd|auth|cookie|credential|private)/i

export function redactSensitiveValue(value: string): string {
  if (!value) return value
  return value
    .replace(/\b(sk-[A-Za-z0-9_-]{8,})\b/g, '[REDACTED]')
    .replace(/\b(ghp_[A-Za-z0-9_]{8,})\b/g, '[REDACTED]')
    .replace(/\b(AIza[A-Za-z0-9_-]{10,})\b/g, '[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[REDACTED]')
}

export function sanitizeSnapshotObject(input: unknown, depth = 0): unknown {
  if (depth > 6) return '[MAX_DEPTH]'
  if (input === null || input === undefined) return input
  if (typeof input === 'string') {
    const trimmed = input.trim()
    if (trimmed.length >= 24 && !/\s/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
      return '[REDACTED]'
    }
    return redactSensitiveValue(input)
  }
  if (typeof input === 'number' || typeof input === 'boolean') return input
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeSnapshotObject(item, depth + 1))
  }
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_KEY_RE.test(k)) {
        out[k] = v ? '[REDACTED]' : ''
      } else {
        out[k] = sanitizeSnapshotObject(v, depth + 1)
      }
    }
    return out
  }
  return String(input)
}

export function evaluateSettingsDiagnostics(
  input: SettingsDiagnosticInput
): SettingsDiagnosticReport {
  const checks: DiagnosticCheckItem[] = [
    {
      id: 'vault',
      label: '知识库挂载状态',
      status: input.vaultConfigured ? 'ok' : 'missing',
      detail: input.vaultConfigured ? '知识库已连接就绪' : '尚未挂载有效知识库路径',
      suggestion: input.vaultConfigured ? undefined : '前往「系统底座」选择或校验知识库目录。',
    },
    {
      id: 'ai_endpoints',
      label: 'AI 模型端点配置',
      status: input.aiConfigured ? 'ok' : 'missing',
      detail: input.aiConfigured
        ? `已检测到可用端点（共 ${input.endpointCount} 个配置项）`
        : '未检测到有效 AI API 端点',
      suggestion: input.aiConfigured ? undefined : '请在 AI 端点设置中添加并启用至少一个云端或内置模型端点。',
    },
    {
      id: 'exam_profile',
      label: '报考科目画像',
      status: input.examProfileConfigured ? 'ok' : 'warn',
      detail: input.examProfileConfigured
        ? input.examProfileSummary || '已完成目标科目配置'
        : '尚未完成个性化报考科目配置',
      suggestion: input.examProfileConfigured ? undefined : '完成科目选择后，课程、真题与闪卡将精准过滤。',
    },
    {
      id: 'network_proxy',
      label: '网络代理通道（可选）',
      status: input.proxyConfigured ? 'ok' : 'warn',
      detail: input.proxyConfigured ? '已配置网络代理地址' : '未配置代理（直连网络环境可忽略）',
      suggestion: input.proxyConfigured ? undefined : '若海外模型接口访问受限，可按需填写 HTTP 代理。',
    },
    {
      id: 'runtime_mode',
      label: '运行环境模式',
      status: 'ok',
      detail: input.isStandalone ? '本地单机 / 桌面端运行模式' : '云端多租户协同模式',
    },
  ]

  let okCount = 0
  let warnCount = 0
  let missingCount = 0
  let score = 0

  for (const item of checks) {
    if (item.status === 'ok') {
      okCount += 1
      score += 20
    } else if (item.status === 'warn') {
      warnCount += 1
      score += 12
    } else {
      missingCount += 1
    }
  }

  const readinessPercent = Math.max(0, Math.min(100, score))
  const sanitizedSettings = input.rawSettings ? sanitizeSnapshotObject(input.rawSettings) : null

  const redactedSummary: Record<string, unknown> = {
    mode: input.isStandalone ? 'standalone' : 'cloud',
    readinessPercent,
    vaultConfigured: input.vaultConfigured,
    aiConfigured: input.aiConfigured,
    endpointCount: input.endpointCount,
    proxyConfigured: input.proxyConfigured,
    examProfileConfigured: input.examProfileConfigured,
    settingsSnapshot: sanitizedSettings,
  }

  return {
    readinessPercent,
    okCount,
    warnCount,
    missingCount,
    checks,
    redactedSummary,
    generatedAt: new Date().toISOString(),
  }
}

export function buildSettingsDiagnosticsMarkdown(report: SettingsDiagnosticReport): string {
  const statusIcon: Record<DiagnosticCheckStatus, string> = {
    ok: '✅',
    warn: '⚠️',
    missing: '❌',
  }

  const lines: string[] = [
    `# CoreForge 配置完整性自检与脱敏排障快照`,
    ``,
    `> **安全声明**：本报告已自动脱敏处理，**不包含任何 API Key、Token、密码或会话凭据**。`,
    ``,
    `- **生成时间**：${report.generatedAt}`,
    `- **配置就绪度**：${report.readinessPercent}%（正常 ${report.okCount} / 提示 ${report.warnCount} / 缺失 ${report.missingCount}）`,
    ``,
    `## 检查项明细`,
    ...report.checks.map((c) => {
      const tip = c.suggestion ? `（建议：${c.suggestion}）` : ''
      return `- ${statusIcon[c.status]} **${c.label}**：${c.detail}${tip}`
    }),
    ``,
    `## 脱敏配置摘要（JSON）`,
    '```json',
    JSON.stringify(report.redactedSummary, null, 2),
    '```',
    ``,
  ]

  return lines.join('\n')
}
