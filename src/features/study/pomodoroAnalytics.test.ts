import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  appendPomodoroLog,
  buildPomodoroLogMarkdown,
  clearPomodoroLogs,
  loadPomodoroLogs,
  summarizePomodoroLogs,
  type StorageLike,
} from './pomodoroAnalytics'

function createMemStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v) },
    removeItem: k => { map.delete(k) },
  }
}

test('pomodoroAnalytics: 持久化上限裁剪与损坏 JSON 容错', () => {
  const store = createMemStorage()
  for (let i = 0; i < 12; i++) {
    appendPomodoroLog({ subject: '408', minutes: 25, completedAt: 1000 + i, dateKey: '2026-12-29' }, store, 10)
  }
  assert.equal(loadPomodoroLogs(store).length, 10)

  store.setItem('coreforge_pomodoro_session_logs_v1', '{broken')
  assert.deepEqual(loadPomodoroLogs(store), [])

  clearPomodoroLogs(store)
  assert.deepEqual(loadPomodoroLogs(store), [])
})

test('summarizePomodoroLogs: 计算今日/近7天/连击与学科分布', () => {
  const logs = [
    { id: '1', subject: '408' as const, minutes: 25, completedAt: 1, dateKey: '2026-12-29' },
    { id: '2', subject: 'math' as const, minutes: 45, completedAt: 2, dateKey: '2026-12-29' },
    { id: '3', subject: 'english' as const, minutes: 30, completedAt: 3, dateKey: '2026-12-28' },
    { id: '4', subject: '408' as const, minutes: 25, completedAt: 4, dateKey: '2026-12-27' },
    // 断一天
    { id: '5', subject: 'politics' as const, minutes: 20, completedAt: 5, dateKey: '2026-12-20' },
  ]
  const summary = summarizePomodoroLogs(logs, '2026-12-29')
  assert.equal(summary.totalSessions, 5)
  assert.equal(summary.totalMinutes, 145)
  assert.equal(summary.todayMinutes, 70)
  assert.equal(summary.weekMinutes, 125)
  assert.equal(summary.streakDays, 3)
  assert.equal(summary.bySubject['408'], 50)
  assert.equal(summary.last7Days.length, 7)

  const md = buildPomodoroLogMarkdown(summary, logs)
  assert.match(md, /番茄专注复盘统计报告/)
  assert.match(md, /145 分钟/)
  assert.match(md, /计算机 408/)
})
