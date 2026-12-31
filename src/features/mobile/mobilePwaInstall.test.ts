import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPwaInstallInstruction,
  detectPwaInstallPlatform,
  shouldShowPwaInstallPrompt,
} from './mobilePwaInstall'

describe('mobilePwaInstall', () => {
  it('standalone 模式绝不重复引导安装', () => {
    const plat = detectPwaInstallPlatform({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1',
      isStandalone: true,
    })
    assert.equal(plat, 'standalone')
    assert.equal(shouldShowPwaInstallPrompt({ platform: plat }), false)
  })

  it('准确识别 iOS Safari 与排除微信内置浏览器', () => {
    assert.equal(
      detectPwaInstallPlatform({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
      }),
      'ios_safari'
    )
    assert.equal(
      detectPwaInstallPlatform({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) MicroMessenger/8.0 Safari/604.1',
      }),
      'other'
    )
  })

  it('准确识别 Android Chromium 浏览器', () => {
    assert.equal(
      detectPwaInstallPlatform({
        userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36',
      }),
      'android_chromium'
    )
  })

  it('关闭后 7 天内处于静默期不重复弹出', () => {
    const now = Date.UTC(2026, 11, 31)
    assert.equal(
      shouldShowPwaInstallPrompt({
        platform: 'ios_safari',
        dismissedAtMs: now - 3 * 86400 * 1000,
        nowMs: now,
        cooldownDays: 7,
      }),
      false
    )
    assert.equal(
      shouldShowPwaInstallPrompt({
        platform: 'ios_safari',
        dismissedAtMs: now - 8 * 86400 * 1000,
        nowMs: now,
        cooldownDays: 7,
      }),
      true
    )
  })

  it('other 平台静默不显示', () => {
    assert.equal(shouldShowPwaInstallPrompt({ platform: 'other' }), false)
  })

  it('buildPwaInstallInstruction 返回对应平台中文步骤', () => {
    assert.equal(buildPwaInstallInstruction('ios_safari').steps.length, 2)
    assert.equal(buildPwaInstallInstruction('android_chromium').steps.length, 2)
    assert.deepEqual(buildPwaInstallInstruction('standalone').steps, [])
  })
})
