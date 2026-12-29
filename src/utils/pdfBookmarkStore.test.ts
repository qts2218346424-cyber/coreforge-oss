import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPdfBookmarksMarkdown,
  loadPdfDocState,
  removePdfBookmark,
  savePdfProgress,
  upsertPdfBookmark,
  type StorageLike,
} from './pdfBookmarkStore'

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
}

test('空状态读取返回默认第 1 页与空书签列表', () => {
  const store = createMemoryStorage()
  const state = loadPdfDocState('shared:math.pdf', store)
  assert.equal(state.lastPage, 1)
  assert.equal(state.totalPages, 0)
  assert.deepEqual(state.bookmarks, [])
})

test('阅读进度保存支持边界裁剪', () => {
  const store = createMemoryStorage()
  const s1 = savePdfProgress('shared:cs408.pdf', 150, 120, store)
  assert.equal(s1.lastPage, 120)
  assert.equal(s1.totalPages, 120)
  const s2 = savePdfProgress('shared:cs408.pdf', -3, 120, store)
  assert.equal(s2.lastPage, 1)
})

test('新增/升序排列/删除书签且多文档互不干扰', () => {
  const store = createMemoryStorage()
  upsertPdfBookmark('docA', { page: 42, label: '高频考点', note: 'PV操作原语' }, store)
  upsertPdfBookmark('docA', { page: 12, label: '错题页', note: '虚拟地址转换' }, store)
  upsertPdfBookmark('docB', { page: 5, label: '公式推导' }, store)

  const aState = loadPdfDocState('docA', store)
  assert.equal(aState.bookmarks.length, 2)
  assert.equal(aState.bookmarks[0].page, 12)
  assert.equal(aState.bookmarks[1].page, 42)

  const removed = removePdfBookmark('docA', aState.bookmarks[0].id, store)
  assert.equal(removed.bookmarks.length, 1)
  assert.equal(loadPdfDocState('docB', store).bookmarks.length, 1)
})

test('Markdown 导出包含进度百分比与页码批注', () => {
  const store = createMemoryStorage()
  savePdfProgress('docC', 25, 100, store)
  upsertPdfBookmark('docC', { page: 25, label: '需复盘', note: '注意边界条件' }, store)
  const md = buildPdfBookmarksMarkdown('2025 数学一真题', loadPdfDocState('docC', store))
  assert.match(md, /25%/)
  assert.match(md, /P\.25/)
  assert.match(md, /注意边界条件/)
})
