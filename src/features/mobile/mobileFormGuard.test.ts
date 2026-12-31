import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeMobileAuthPaddingBottom,
  evaluateMobileFormReadiness,
} from './mobileFormGuard'

describe('mobileFormGuard', () => {
  it('空用户名禁止提交并给出提示', () => {
    const res = evaluateMobileFormReadiness({ username: '   ', password: 'password123' })
    assert.equal(res.canSubmit, false)
    assert.match(res.hint, /账号/)
  })

  it('密码短于最小长度禁止提交', () => {
    const res = evaluateMobileFormReadiness({ username: 'demo', password: '123', minPasswordLength: 6 })
    assert.equal(res.canSubmit, false)
    assert.equal(res.strengthLevel, 'weak')
  })

  it('符合要求且含字母数字时判定 medium 可提交', () => {
    const res = evaluateMobileFormReadiness({ username: 'demo', password: 'abc12345' })
    assert.equal(res.canSubmit, true)
    assert.equal(res.strengthLevel, 'medium')
  })

  it('长密码且含字母数字符号时判定 strong', () => {
    const res = evaluateMobileFormReadiness({ username: 'demo', password: 'Str0ng!Password' })
    assert.equal(res.canSubmit, true)
    assert.equal(res.strengthLevel, 'strong')
  })

  it('computeMobileAuthPaddingBottom 在软键盘弹出时避让键盘', () => {
    assert.equal(computeMobileAuthPaddingBottom(true), 'calc(var(--cf-kb-inset, 0px) + 1rem)')
    assert.equal(computeMobileAuthPaddingBottom(false), 'max(1.25rem, env(safe-area-inset-bottom, 0px))')
  })

  it('自定义最小长度生效', () => {
    assert.equal(evaluateMobileFormReadiness({ username: 'a', password: '1234', minPasswordLength: 4 }).canSubmit, true)
  })
})
