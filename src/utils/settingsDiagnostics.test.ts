import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSettingsDiagnosticsMarkdown,
  evaluateSettingsDiagnostics,
  redactSensitiveValue,
  sanitizeSnapshotObject,
} from './settingsDiagnostics'

test('全部配置就绪时返回 100% 就绪度', () => {
  const report = evaluateSettingsDiagnostics({
    vaultConfigured: true,
    aiConfigured: true,
    endpointCount: 2,
    proxyConfigured: true,
    examProfileConfigured: true,
    examProfileSummary: '数学一 / 英语一 / 408',
    isStandalone: false,
  })
  assert.equal(report.readinessPercent, 100)
  assert.equal(report.okCount, 5)
  assert.equal(report.missingCount, 0)
})

test('缺项诊断准确识别缺失与警告', () => {
  const report = evaluateSettingsDiagnostics({
    vaultConfigured: false,
    aiConfigured: false,
    endpointCount: 0,
    proxyConfigured: false,
    examProfileConfigured: false,
    isStandalone: true,
  })
  assert.equal(report.missingCount, 2)
  assert.equal(report.warnCount, 2)
  assert.equal(report.okCount, 1)
  assert.ok(report.readinessPercent < 60)
})

test('深度嵌套敏感字段与密钥字符串彻底脱敏', () => {
  const secretKey = 'sk-live-supersecretkey1234567890'
  const rawToken = 'ghp_1234567890abcdefghij'
  assert.equal(redactSensitiveValue(`Bearer ${secretKey}`), 'Bearer [REDACTED]')
  assert.equal(redactSensitiveValue(rawToken), '[REDACTED]')

  const sanitized = sanitizeSnapshotObject({
    vaultPath: '/data/vault',
    ai: {
      endpoints: [
        { name: 'main', apiKey: secretKey, baseUrl: 'https://api.example.com/v1' },
      ],
    },
    nested: {
      password: 'MySecretPassword!123',
      accessToken: rawToken,
    },
  })

  const json = JSON.stringify(sanitized)
  assert.ok(!json.includes(secretKey))
  assert.ok(!json.includes(rawToken))
  assert.ok(!json.includes('MySecretPassword'))
  assert.match(json, /\[REDACTED\]/)
})

test('导出 Markdown 声明已脱敏且不含原始密钥', () => {
  const secret = 'sk-test-secret999999999999999'
  const report = evaluateSettingsDiagnostics({
    vaultConfigured: true,
    aiConfigured: true,
    endpointCount: 1,
    proxyConfigured: false,
    examProfileConfigured: true,
    isStandalone: false,
    rawSettings: { ai: { apiKey: secret, baseUrl: 'https://api.example.com' } },
  })
  const md = buildSettingsDiagnosticsMarkdown(report)
  assert.match(md, /已自动脱敏/)
  assert.ok(!md.includes(secret))
  assert.match(md, /\[REDACTED\]/)
})
