import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMobileReadingCssVars,
  DEFAULT_MOBILE_READING_PREFS,
  normalizeMobileReadingPrefs,
  stepMobileFontScale,
} from './mobileReadingPrefs'

describe('mobileReadingPrefs', () => {
  it('非法或空输入回落至默认阅读偏好', () => {
    assert.deepEqual(normalizeMobileReadingPrefs(null), DEFAULT_MOBILE_READING_PREFS)
    assert.deepEqual(normalizeMobileReadingPrefs({ fontScale: 'huge', lineHeight: 'weird' }), DEFAULT_MOBILE_READING_PREFS)
  })

  it('合法偏好原样保留', () => {
    assert.deepEqual(
      normalizeMobileReadingPrefs({ fontScale: 'lg', lineHeight: 'relaxed' }),
      { fontScale: 'lg', lineHeight: 'relaxed' }
    )
  })

  it('stepMobileFontScale 支持递增递减并夹紧边界', () => {
    assert.equal(stepMobileFontScale('sm', -1), 'sm')
    assert.equal(stepMobileFontScale('sm', 1), 'base')
    assert.equal(stepMobileFontScale('lg', 1), 'xl')
    assert.equal(stepMobileFontScale('xl', 1), 'xl')
  })

  it('buildMobileReadingCssVars 输出正确 CSS 变量比率', () => {
    assert.deepEqual(
      buildMobileReadingCssVars({ fontScale: 'lg', lineHeight: 'relaxed' }),
      { '--cf-mobile-read-scale': '1.08', '--cf-mobile-read-lh': '1.9' }
    )
    assert.deepEqual(
      buildMobileReadingCssVars({ fontScale: 'sm', lineHeight: 'compact' }),
      { '--cf-mobile-read-scale': '0.94', '--cf-mobile-read-lh': '1.5' }
    )
  })

  it('返回值独立拷贝避免污染默认常量', () => {
    const a = normalizeMobileReadingPrefs(undefined)
    a.fontScale = 'xl'
    assert.equal(DEFAULT_MOBILE_READING_PREFS.fontScale, 'base')
  })

  it('四档字号顺序单调递增', () => {
    const s = buildMobileReadingCssVars({ fontScale: 'sm', lineHeight: 'normal' })['--cf-mobile-read-scale']
    const b = buildMobileReadingCssVars({ fontScale: 'base', lineHeight: 'normal' })['--cf-mobile-read-scale']
    const l = buildMobileReadingCssVars({ fontScale: 'lg', lineHeight: 'normal' })['--cf-mobile-read-scale']
    const x = buildMobileReadingCssVars({ fontScale: 'xl', lineHeight: 'normal' })['--cf-mobile-read-scale']
    assert.ok(Number(s) < Number(b) && Number(b) < Number(l) && Number(l) < Number(x))
  })
})
