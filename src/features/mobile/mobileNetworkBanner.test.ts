import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateMobileNetwork } from './mobileNetworkBanner'

describe('mobileNetworkBanner', () => {
  it('离线状态返回 offline 且展示横幅', () => {
    const res = evaluateMobileNetwork({ isOnline: false })
    assert.equal(res.quality, 'offline')
    assert.equal(res.showBanner, true)
    assert.match(res.title, /离线/)
  })

  it('2g 或 slow-2g 判定为弱网并展示横幅', () => {
    assert.equal(evaluateMobileNetwork({ isOnline: true, effectiveType: '2g' }).quality, 'slow')
    assert.equal(evaluateMobileNetwork({ isOnline: true, effectiveType: 'slow-2g' }).showBanner, true)
  })

  it('RTT >= 900ms 即使 4g 也提示弱网', () => {
    const res = evaluateMobileNetwork({ isOnline: true, effectiveType: '4g', rttMs: 1200 })
    assert.equal(res.quality, 'slow')
    assert.equal(res.showBanner, true)
  })

  it('正常 4g 低延迟不展示横幅', () => {
    const res = evaluateMobileNetwork({ isOnline: true, effectiveType: '4g', rttMs: 80 })
    assert.equal(res.quality, 'online')
    assert.equal(res.showBanner, false)
  })

  it('未提供 effectiveType 与 rtt 时在线状态静默', () => {
    assert.equal(evaluateMobileNetwork({ isOnline: true }).showBanner, false)
  })

  it('容忍 NaN 与大小写差异', () => {
    assert.equal(evaluateMobileNetwork({ isOnline: true, rttMs: Number.NaN }).quality, 'online')
    assert.equal(evaluateMobileNetwork({ isOnline: true, effectiveType: '2G' }).quality, 'slow')
  })
})
