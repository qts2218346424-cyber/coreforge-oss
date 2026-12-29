import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  clearNoteSnapshots,
  computeLineDiff,
  loadNoteSnapshots,
  saveNoteSnapshot,
  type StorageLike,
} from '../noteSnapshotStore'

function createMemStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v) },
    removeItem: k => { map.delete(k) },
  }
}

test('noteSnapshotStore: 保存去重、15 条上限与按路径隔离', () => {
  const store = createMemStorage()
  const pathA = '408/os.md'
  const pathB = 'math/calc.md'

  saveNoteSnapshot(pathA, 'OS', 'v1 内容', 'save', store, 15, 1000)
  // 相同内容 save 不重复写入
  const dedup = saveNoteSnapshot(pathA, 'OS', 'v1 内容', 'save', store, 15, 2000)
  assert.equal(dedup.length, 1)

  for (let i = 2; i <= 20; i++) {
    saveNoteSnapshot(pathA, 'OS', `v${i} 内容`, 'save', store, 15, 1000 + i)
  }
  saveNoteSnapshot(pathB, 'Calc', '高数笔记', 'manual', store, 15, 5000)

  const listA = loadNoteSnapshots(pathA, store)
  const listB = loadNoteSnapshots(pathB, store)
  assert.equal(listA.length, 15)
  assert.equal(listA[0].content, 'v20 内容')
  assert.equal(listB.length, 1)

  clearNoteSnapshots(pathA, store)
  assert.equal(loadNoteSnapshots(pathA, store).length, 0)
  assert.equal(loadNoteSnapshots(pathB, store).length, 1)
})

test('noteSnapshotStore: 损坏 JSON 容错', () => {
  const store = createMemStorage()
  store.setItem('coreforge_note_snapshots_v1:bad.md', '{oops')
  assert.deepEqual(loadNoteSnapshots('bad.md', store), [])
})

test('computeLineDiff: 精确计算新增与删除行', () => {
  const oldText = ['第一行', '旧第二行', '第三行'].join('\n')
  const newText = ['第一行', '新第二行', '第三行', '第四行'].join('\n')
  const diff = computeLineDiff(oldText, newText)
  assert.equal(diff.added, 2)
  assert.equal(diff.removed, 1)
  assert.equal(diff.truncated, false)
  assert.ok(diff.lines.some(l => l.type === 'remove' && l.text === '旧第二行'))
  assert.ok(diff.lines.some(l => l.type === 'add' && l.text === '新第二行'))
  assert.ok(diff.lines.some(l => l.type === 'add' && l.text === '第四行'))
})
