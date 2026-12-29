import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  countTreeStats,
  loadFileTreePrefs,
  recordRecentPath,
  saveFileTreePrefs,
  sortTreeNodes,
  togglePinnedPath,
  type StorageLike,
} from '../fileTreePrefs'

function createMemStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v) },
    removeItem: k => { map.delete(k) },
  }
}

test('fileTreePrefs: 收藏置顶、最近打开去重裁剪与持久化容错', () => {
  const store = createMemStorage()
  let prefs = loadFileTreePrefs(store)
  assert.deepEqual(prefs, { pinnedPaths: [], recentPaths: [], sortOrder: 'asc' })

  prefs = togglePinnedPath(prefs, '408/os.md', 3)
  prefs = togglePinnedPath(prefs, 'math/calc.md', 3)
  assert.deepEqual(prefs.pinnedPaths, ['math/calc.md', '408/os.md'])
  prefs = togglePinnedPath(prefs, '408/os.md', 3)
  assert.deepEqual(prefs.pinnedPaths, ['math/calc.md'])

  for (let i = 1; i <= 10; i++) {
    prefs = recordRecentPath(prefs, `n${i}.md`, 8)
  }
  assert.equal(prefs.recentPaths.length, 8)
  assert.equal(prefs.recentPaths[0], 'n10.md')
  assert.equal(prefs.recentPaths[7], 'n3.md')

  saveFileTreePrefs({ ...prefs, sortOrder: 'desc' }, store)
  const loaded = loadFileTreePrefs(store)
  assert.equal(loaded.sortOrder, 'desc')
  assert.equal(loaded.pinnedPaths[0], 'math/calc.md')

  store.setItem('coreforge_file_tree_prefs_v1', '{bad-json')
  assert.deepEqual(loadFileTreePrefs(store), { pinnedPaths: [], recentPaths: [], sortOrder: 'asc' })
})

test('sortTreeNodes 与 countTreeStats: 目录始终优先且递归升降序排序', () => {
  const sample = [
    { name: 'z.md', type: 'file' },
    { name: 'b-dir', type: 'folder', children: [{ name: '2.md', type: 'file' }, { name: '1.md', type: 'file' }] },
    { name: 'a.md', type: 'file' },
    { name: 'a-dir', type: 'folder', children: [] },
  ]
  const asc = sortTreeNodes(sample, 'asc')
  assert.deepEqual(asc.map(n => n.name), ['a-dir', 'b-dir', 'a.md', 'z.md'])
  assert.deepEqual(asc[1].children?.map(n => n.name), ['1.md', '2.md'])

  const desc = sortTreeNodes(sample, 'desc')
  assert.deepEqual(desc.map(n => n.name), ['b-dir', 'a-dir', 'z.md', 'a.md'])
  assert.deepEqual(desc[0].children?.map(n => n.name), ['2.md', '1.md'])

  assert.deepEqual(countTreeStats(sample), { files: 4, folders: 2 })
})
