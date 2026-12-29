import test from 'node:test'
import assert from 'node:assert/strict'
import {
  KAOYAN_VOCAB_ROOTS,
  buildVocabRootsMarkdown,
  filterVocabRoots,
} from './vocabRootCatalog'

test('内置词根库数量 >= 16 且支持按类型筛选', () => {
  assert.ok(KAOYAN_VOCAB_ROOTS.length >= 16)
  const prefixes = filterVocabRoots('', 'prefix')
  assert.ok(prefixes.length >= 2)
  assert.ok(prefixes.every((p) => p.kind === 'prefix'))
})

test('按派生词模糊检索命中对应词根', () => {
  const hits = filterVocabRoots('inspect')
  assert.equal(hits.length, 1)
  assert.match(hits[0].affix, /spect/)

  const none = filterVocabRoots('zzzz_nonexistent_word')
  assert.equal(none.length, 0)
})

test('Markdown 导出生成标准表格与拆解信息', () => {
  const md = buildVocabRootsMarkdown(filterVocabRoots('spect'))
  assert.match(md, /\| 词根\/词缀 \| 类型 \| 核心释义 \|/)
  assert.match(md, /perspective/)
})
