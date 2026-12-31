import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  formatAudioVolumePct,
  normalizeAudioVolume,
  toggleMuteVolume,
} from './mobileAudioControls'

describe('mobileAudioControls', () => {
  it('normalizeAudioVolume 夹紧范围并保留两位小数', () => {
    assert.equal(normalizeAudioVolume(-0.2), 0)
    assert.equal(normalizeAudioVolume(1.5), 1)
    assert.equal(normalizeAudioVolume(0.634), 0.63)
    assert.equal(normalizeAudioVolume(Number.NaN), 0.5)
  })

  it('formatAudioVolumePct 格式化百分比文案', () => {
    assert.equal(formatAudioVolumePct(0), '0%')
    assert.equal(formatAudioVolumePct(0.65), '65%')
    assert.equal(formatAudioVolumePct(1), '100%')
  })

  it('非静音状态切换为静音并记住原音量', () => {
    assert.deepEqual(toggleMuteVolume(0.75, 0.5), {
      volume: 0,
      lastNonZero: 0.75,
      isMuted: true,
    })
  })

  it('静音状态切换恢复先前非零音量', () => {
    assert.deepEqual(toggleMuteVolume(0, 0.8), {
      volume: 0.8,
      lastNonZero: 0.8,
      isMuted: false,
    })
  })

  it('静音且历史音量为 0 时回落到默认 0.6', () => {
    assert.deepEqual(toggleMuteVolume(0, 0), {
      volume: 0.6,
      lastNonZero: 0.6,
      isMuted: false,
    })
  })

  it('连续两次切换可往返恢复', () => {
    const first = toggleMuteVolume(0.42, 0.42)
    const second = toggleMuteVolume(first.volume, first.lastNonZero)
    assert.equal(second.volume, 0.42)
    assert.equal(second.isMuted, false)
  })
})
