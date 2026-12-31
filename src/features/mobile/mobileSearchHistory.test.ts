import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_HOT_SEARCH_TERMS,
  MAX_MOBILE_SEARCH_HISTORY,
  MAX_MOBILE_SEARCH_TERM_LEN,
  MOBILE_SEARCH_HISTORY_KEY,
  buildQuickSearchChips,
  loadMobileSearchHistory,
  normalizeSearchTerm,
  recordSearchTerm,
  removeSearchTerm,
  saveMobileSearchHistory,
  type StorageLike,
} from './mobileSearchHistory.ts'

test('空白或纯空格搜索词被忽略并返回原数组拷贝', () => {
  const base = ['408', '真题']
  const next = recordSearchTerm(base, '   \t\n  ')
  assert.deepEqual(next, ['408', '真题'])
  assert.notEqual(next, base)
})

test('重复搜索词会去重并置顶', () => {
  const next = recordSearchTerm(['408', '护眼', '错题本'], '  错题本  ')
  assert.deepEqual(next, ['错题本', '408', '护眼'])
})

test('超出上限 8 条时淘汰最旧记录', () => {
  let hist: string[] = []
  for (let i = 1; i <= 10; i += 1) {
    hist = recordSearchTerm(hist, `词${i}`)
  }
  assert.equal(hist.length, MAX_MOBILE_SEARCH_HISTORY)
  assert.equal(hist[0], '词10')
  assert.equal(hist[hist.length - 1], '词3')
})

test('超长搜索词会折叠空白并按 40 字截断', () => {
  const raw = `  ${'研'.repeat(50)}   笔记  `
  const norm = normalizeSearchTerm(raw)
  assert.equal(norm.length, MAX_MOBILE_SEARCH_TERM_LEN)
  assert.equal(norm, '研'.repeat(40))
  assert.equal(normalizeSearchTerm('  操作系统   PV原语 '), '操作系统 PV原语')
})

test('removeSearchTerm 能精准删除指定词而不影响其他项', () => {
  const next = removeSearchTerm(['408', '护眼', '真题'], ' 护眼 ')
  assert.deepEqual(next, ['408', '真题'])
})

test('buildQuickSearchChips 历史优先并用不重复热词补齐上限', () => {
  const chips = buildQuickSearchChips(['护眼', '线性代数', '护眼'], DEFAULT_HOT_SEARCH_TERMS, 5)
  assert.deepEqual(chips, [
    { label: '护眼', kind: 'history' },
    { label: '线性代数', kind: 'history' },
    { label: '408', kind: 'hot' },
    { label: '错题本', kind: 'hot' },
    { label: '真题', kind: 'hot' },
  ])
})

test('storage 正常读写与异常兜底', () => {
  const map = new Map<string, string>()
  const okStorage: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
  assert.equal(saveMobileSearchHistory(['408', '  真题 ', ''], okStorage), true)
  assert.deepEqual(loadMobileSearchHistory(okStorage), ['408', '真题'])
  map.set(MOBILE_SEARCH_HISTORY_KEY, '{bad-json')
  assert.deepEqual(loadMobileSearchHistory(okStorage), [])

  const brokenStorage: StorageLike = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota')
    },
  }
  assert.deepEqual(loadMobileSearchHistory(brokenStorage), [])
  assert.equal(saveMobileSearchHistory(['408'], brokenStorage), false)
  assert.deepEqual(loadMobileSearchHistory(null), [])
})
