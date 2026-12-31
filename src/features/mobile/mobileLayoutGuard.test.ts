import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  auditHorizontalOverflow,
  auditMobileInputFontSize,
  auditTouchTarget,
  buildMobileAuditSummary,
} from './mobileLayoutGuard'

describe('mobileLayoutGuard', () => {
  it('auditTouchTarget 正确分级 pass / warn / fail', () => {
    assert.equal(auditTouchTarget({ width: 44, height: 48 }).severity, 'pass')
    assert.equal(auditTouchTarget({ width: 38, height: 44 }).severity, 'warn')
    assert.equal(auditTouchTarget({ width: 28, height: 28 }).severity, 'fail')
  })

  it('auditMobileInputFontSize 检测小于 16px 的 iOS 聚焦放大风险', () => {
    const ok = auditMobileInputFontSize(16)
    assert.equal(ok.passed, true)
    assert.equal(ok.willAutoZoomOnIos, false)

    const warn = auditMobileInputFontSize(14)
    assert.equal(warn.severity, 'warn')
    assert.equal(warn.willAutoZoomOnIos, true)

    const fail = auditMobileInputFontSize(12)
    assert.equal(fail.severity, 'fail')
  })

  it('auditHorizontalOverflow 忽略 1px 内亚像素舍入误差', () => {
    assert.equal(auditHorizontalOverflow(390.6, 390).hasOverflow, false)
    assert.equal(auditHorizontalOverflow(402, 390).severity, 'warn')
    assert.equal(auditHorizontalOverflow(440, 390).severity, 'fail')
  })

  it('buildMobileAuditSummary 在全达标时输出 100 分 A 级', () => {
    const summary = buildMobileAuditSummary({
      touchTargets: [
        { width: 44, height: 44 },
        { width: 48, height: 50 },
      ],
      inputFontSizesPx: [16, 17],
      scrollWidth: 390.4,
      clientWidth: 390,
    })
    assert.equal(summary.score, 100)
    assert.equal(summary.grade, 'A')
    assert.equal(summary.issueCount, 0)
    assert.deepEqual(summary.suggestions, [])
  })

  it('buildMobileAuditSummary 在存在多类问题时正确扣分并给出修复建议', () => {
    const summary = buildMobileAuditSummary({
      touchTargets: [
        { width: 30, height: 30 },
        { width: 32, height: 32 },
      ],
      inputFontSizesPx: [14],
      scrollWidth: 430,
      clientWidth: 390,
    })
    assert.ok(summary.score < 50)
    assert.equal(summary.grade, 'D')
    assert.equal(summary.issueCount, 4)
    assert.equal(summary.suggestions.length, 3)
  })

  it('容忍零/负尺寸异常输入', () => {
    assert.equal(auditTouchTarget({ width: -5, height: Number.NaN }).passed, false)
    assert.equal(auditHorizontalOverflow(Number.NaN, 390).hasOverflow, false)
  })
})
