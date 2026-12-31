import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getMobileEmptyPreset,
  resolveMistakeEmptyScene,
  type MobileEmptyScene,
} from './mobileEmptyStatePresets.ts'

const ALL_SCENES: MobileEmptyScene[] = [
  'mistakes-due',
  'mistakes-all',
  'notes',
  'search',
  'flashcards',
]

test('五种场景预设均包含完整非空标题、副标题与按钮文案', () => {
  for (const scene of ALL_SCENES) {
    const preset = getMobileEmptyPreset(scene)
    assert.equal(preset.scene, scene)
    assert.ok(preset.title.length > 0)
    assert.ok(preset.subtitle.length > 0)
    assert.ok(preset.primaryLabel.length > 0)
  }
})

test('overrides 可局部覆盖默认文案而不影响其余字段', () => {
  const preset = getMobileEmptyPreset('search', { title: '换个词再搜试试' })
  assert.equal(preset.title, '换个词再搜试试')
  assert.equal(preset.subtitle, getMobileEmptyPreset('search').subtitle)
})

test('空白 override 自动回退默认文案', () => {
  const preset = getMobileEmptyPreset('notes', {
    title: '   ',
    subtitle: '',
    primaryLabel: '  ',
  })
  assert.deepEqual(preset, getMobileEmptyPreset('notes'))
})

test('resolveMistakeEmptyScene 正确区分 due 与非 due 状态', () => {
  assert.equal(resolveMistakeEmptyScene('due'), 'mistakes-due')
  assert.equal(resolveMistakeEmptyScene('all'), 'mistakes-all')
  assert.equal(resolveMistakeEmptyScene('mastered'), 'mistakes-all')
})

test('所有按钮文案保持简洁适合移动端单行呈现', () => {
  for (const scene of ALL_SCENES) {
    assert.ok(getMobileEmptyPreset(scene).primaryLabel.length <= 8)
  }
})

test('未知 scene 安全回退至 notes 文案', () => {
  const preset = getMobileEmptyPreset('unknown-scene' as MobileEmptyScene)
  assert.equal(preset.title, getMobileEmptyPreset('notes').title)
})

test('不同场景的默认标题各具语义互不相同', () => {
  const titles = new Set(ALL_SCENES.map((s) => getMobileEmptyPreset(s).title))
  assert.equal(titles.size, ALL_SCENES.length)
})
