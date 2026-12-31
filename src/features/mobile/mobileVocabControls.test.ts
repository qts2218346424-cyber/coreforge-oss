import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOBILE_VOCAB_TABS,
  getNextVocabTab,
  getVocabTabProgress,
  resolveVocabTabHint,
} from './mobileVocabControls.ts'

test('定义完整 6 个词汇学习模式短标签', () => {
  assert.equal(MOBILE_VOCAB_TABS.length, 6)
  assert.deepEqual(
    MOBILE_VOCAB_TABS.map((t) => t.key),
    ['review', 'palette', 'browse', 'stats', 'relations', 'import'],
  )
  assert.ok(MOBILE_VOCAB_TABS.every((t) => t.shortLabel.length <= 2 && t.hint.length > 0))
})

test('向后切换依次推进', () => {
  assert.equal(getNextVocabTab('review', 'next'), 'palette')
  assert.equal(getNextVocabTab('browse', 'next'), 'stats')
})

test('向前切换依次回退', () => {
  assert.equal(getNextVocabTab('stats', 'prev'), 'browse')
  assert.equal(getNextVocabTab('palette', 'prev'), 'review')
})

test('首尾边界循环回绕', () => {
  assert.equal(getNextVocabTab('review', 'prev'), 'import')
  assert.equal(getNextVocabTab('import', 'next'), 'review')
})

test('进度索引与百分比计算准确', () => {
  assert.deepEqual(getVocabTabProgress('review'), { index: 0, total: 6, percent: 17 })
  assert.deepEqual(getVocabTabProgress('browse'), { index: 2, total: 6, percent: 50 })
  assert.deepEqual(getVocabTabProgress('import'), { index: 5, total: 6, percent: 100 })
})

test('各模式提示文案准确返回', () => {
  assert.equal(resolveVocabTabHint('review'), '每日间隔复习与拼写特训')
  assert.equal(resolveVocabTabHint('relations'), '词根词缀衍生网络')
  assert.equal(resolveVocabTabHint('import'), '批量导入自定义词表')
})

test('异常非法 Tab 键值安全回退到首项', () => {
  const unknown = 'nonexistent' as never
  assert.equal(getNextVocabTab(unknown, 'next'), 'palette')
  assert.deepEqual(getVocabTabProgress(unknown), { index: 0, total: 6, percent: 17 })
  assert.equal(resolveVocabTabHint(unknown), MOBILE_VOCAB_TABS[0].hint)
})
