import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_MOBILE_APP_SHORTCUTS,
  MOBILE_SHORTCUT_USAGE_KEY,
  loadShortcutUsage,
  rankMobileShortcuts,
  recordShortcutHit,
  saveShortcutUsage,
  type StorageLike,
} from './mobileAppShortcuts.ts'

test('默认快捷启动列表包含 6 个核心路由', () => {
  assert.equal(DEFAULT_MOBILE_APP_SHORTCUTS.length, 6)
  assert.ok(DEFAULT_MOBILE_APP_SHORTCUTS.every((s) => s.path.startsWith('/')))
})

test('按使用频次降序排序并将高频项前置', () => {
  const ranked = rankMobileShortcuts(DEFAULT_MOBILE_APP_SHORTCUTS, {
    graph: 5,
    retest: 9,
    quiz: 2,
  })
  assert.deepEqual(
    ranked.slice(0, 3).map((s) => s.id),
    ['retest', 'graph', 'quiz'],
  )
})

test('相同频次保持原始稳定顺序', () => {
  const ranked = rankMobileShortcuts(DEFAULT_MOBILE_APP_SHORTCUTS, {
    editor: 3,
    pomodoro: 3,
  })
  assert.deepEqual(
    ranked.slice(0, 2).map((s) => s.id),
    ['editor', 'pomodoro'],
  )
})

test('recordShortcutHit 正确累加且忽略空 id', () => {
  const s1 = recordShortcutHit({}, 'quiz')
  const s2 = recordShortcutHit(s1, 'quiz')
  const s3 = recordShortcutHit(s2, '  ')
  assert.equal(s2.quiz, 2)
  assert.deepEqual(s3, { quiz: 2 })
})

test('负数与非法计数被安全归零', () => {
  const ranked = rankMobileShortcuts(DEFAULT_MOBILE_APP_SHORTCUTS, {
    graph: -5,
    chat: Number.NaN,
    quiz: 1,
  })
  assert.equal(ranked[0]?.id, 'quiz')
})

test('storage 正常读写频次统计', () => {
  const map = new Map<string, string>()
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(saveShortcutUsage({ quiz: 4, bad: -1, zero: 0 }, store), true)
  assert.deepEqual(loadShortcutUsage(store), { quiz: 4 })
})

test('异常 JSON 与 storage 报错安全兜底', () => {
  const badMap = new Map<string, string>([[MOBILE_SHORTCUT_USAGE_KEY, '{broken']])
  const badStore: StorageLike = { getItem: (k) => badMap.get(k) ?? null, setItem: () => {} }
  assert.deepEqual(loadShortcutUsage(badStore), {})

  const broken: StorageLike = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota')
    },
  }
  assert.deepEqual(loadShortcutUsage(broken), {})
  assert.equal(saveShortcutUsage({ quiz: 1 }, broken), false)
  assert.deepEqual(loadShortcutUsage(null), {})
})
