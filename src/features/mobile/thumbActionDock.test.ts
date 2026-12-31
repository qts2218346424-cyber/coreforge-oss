import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { computeThumbDockLayout } from './thumbActionDock'

describe('thumbActionDock', () => {
  it('动作数为 0 或负数时隐藏操作栏', () => {
    assert.equal(computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: false, actionCount: 0 }).visible, false)
    assert.equal(computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: false, actionCount: -2 }).visible, false)
  })

  it('软键盘弹出时紧贴键盘上方', () => {
    const res = computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: true, actionCount: 2 })
    assert.equal(res.visible, true)
    assert.equal(res.bottomOffsetCss, 'calc(var(--cf-kb-inset, 0px) + 0.5rem)')
    assert.equal(res.layoutMode, 'split')
  })

  it('无键盘且存在底部 Tab 栏时自动避让', () => {
    const res = computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: false, actionCount: 3 })
    assert.equal(res.bottomOffsetCss, 'calc(var(--cf-mobile-bottom-offset, 4.25rem) + 0.5rem)')
    assert.equal(res.layoutMode, 'triple')
  })

  it('无底部 Tab 栏时使用 safe-area 底部留白', () => {
    const res = computeThumbDockLayout({ hasBottomNav: false, keyboardOpen: false, actionCount: 1 })
    assert.equal(res.bottomOffsetCss, 'max(0.75rem, env(safe-area-inset-bottom, 0px))')
    assert.equal(res.layoutMode, 'single')
  })

  it('按钮最小高度恒为 44px 以符合移动端触控规范', () => {
    const res = computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: false, actionCount: 4 })
    assert.equal(res.buttonMinHeightPx, 44)
    assert.equal(res.layoutMode, 'triple')
  })

  it('容忍 NaN actionCount', () => {
    assert.equal(computeThumbDockLayout({ hasBottomNav: true, keyboardOpen: false, actionCount: Number.NaN }).visible, false)
  })
})
