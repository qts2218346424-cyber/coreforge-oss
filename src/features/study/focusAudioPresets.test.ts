import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  clampAudioVolume,
  FOCUS_AUDIO_PRESETS,
  formatCountdownSeconds,
  recommendPresetByHour,
} from './focusAudioPresets'

test('focusAudioPresets: 内置 5 套预设且音量均在合法区间', () => {
  assert.equal(FOCUS_AUDIO_PRESETS.length, 5)
  for (const p of FOCUS_AUDIO_PRESETS) {
    assert.ok(p.recommendedMinutes >= 15 && p.recommendedMinutes <= 90)
    assert.ok(p.recommendedVolume >= 0 && p.recommendedVolume <= 1)
  }
})

test('clampAudioVolume 与 formatCountdownSeconds: 边界钳制与格式输出', () => {
  assert.equal(clampAudioVolume(-0.5), 0)
  assert.equal(clampAudioVolume(1.8), 1)
  assert.equal(clampAudioVolume(0.456), 0.46)
  assert.equal(formatCountdownSeconds(-10), '00:00')
  assert.equal(formatCountdownSeconds(125), '02:05')
  assert.equal(formatCountdownSeconds(3665), '01:01:05')
})

test('recommendPresetByHour: 按时段推荐合适场景', () => {
  assert.equal(recommendPresetByHour(7).id, 'english-morning')
  assert.equal(recommendPresetByHour(11).id, 'math-proof')
  assert.equal(recommendPresetByHour(15).id, 'politics-recite')
  assert.equal(recommendPresetByHour(20).id, 'deep-quiz')
  assert.equal(recommendPresetByHour(23).id, 'exam-calm')
})
