import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTimelineCheatSheetMarkdown,
  evaluateTimelineDrill,
  generateTimelineDrillQuestions,
  type TimelineEventLike,
} from './politicsTimelineQuiz'

const SAMPLE_EVENTS: TimelineEventLike[] = [
  { id: 'e1', year: 1840, date: '1840年6月', title: '鸦片战争爆发', keyTag: '中国近代史的开端', significance: '社会性质开始变化', era: 'old_democratic', importance: 5, isHistoricalFirst: true },
  { id: 'e2', year: 1919, date: '1919年5月', title: '五四运动', keyTag: '新民主主义革命开端', significance: '工人阶级登上历史舞台', era: 'new_democratic', importance: 5 },
  { id: 'e3', year: 1921, date: '1921年7月', title: '中共一大召开', keyTag: '开天辟地的大事变', significance: '中国共产党成立', era: 'new_democratic', importance: 5, pitfall: '不是在延安召开' },
  { id: 'e4', year: 1935, date: '1935年1月', title: '遵义会议', keyTag: '生死攸关的转折点', significance: '事实上确立领导核心', era: 'new_democratic', importance: 5 },
  { id: 'e5', year: 1949, date: '1949年10月', title: '中华人民共和国成立', keyTag: '开启历史新纪元', significance: '新民主主义革命基本胜利', era: 'socialist_revolution', importance: 5 },
  { id: 'e6', year: 1978, date: '1978年12月', title: '十一届三中全会', keyTag: '改革开放伟大转折', significance: '工作中心转移', era: 'reform_new_era', importance: 5 },
]

test('不足 4 条史实时安全返回空题目数组', () => {
  const qs = generateTimelineDrillQuestions(SAMPLE_EVENTS.slice(0, 3), 5, 100)
  assert.deepEqual(qs, [])
})

test('正常生成 5 题且每题含 4 个互不重复选项与合法答案下标', () => {
  const qs = generateTimelineDrillQuestions(SAMPLE_EVENTS, 5, 2027)
  assert.equal(qs.length, 5)
  for (const q of qs) {
    assert.equal(q.options.length, 4)
    assert.equal(new Set(q.options).size, 4)
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4)
    assert.ok(q.explanation.length > 0)
  }
  const qsRepeat = generateTimelineDrillQuestions(SAMPLE_EVENTS, 5, 2027)
  assert.deepEqual(qs.map((q) => q.prompt), qsRepeat.map((q) => q.prompt))
})

test('判分统计正确率与薄弱时期排行', () => {
  const qs = generateTimelineDrillQuestions(SAMPLE_EVENTS, 5, 2027)
  const answers: Record<string, number> = {}
  qs.forEach((q, idx) => {
    answers[q.id] = idx < 3 ? q.correctIndex : (q.correctIndex + 1) % 4
  })
  const evalResult = evaluateTimelineDrill(qs, answers)
  assert.equal(evalResult.total, 5)
  assert.equal(evalResult.answered, 5)
  assert.equal(evalResult.correct, 3)
  assert.equal(evalResult.accuracy, 60)
  assert.equal(evalResult.wrongItems.length, 2)
  assert.ok(evalResult.weakEras.length >= 1)
})

test('速查表 Markdown 按年份升序并保留史上第一与易混陷阱标记', () => {
  const unordered = [SAMPLE_EVENTS[5], SAMPLE_EVENTS[2], SAMPLE_EVENTS[0]]
  const md = buildTimelineCheatSheetMarkdown(unordered)
  const idx1840 = md.indexOf('## 1840 · 鸦片战争爆发')
  const idx1921 = md.indexOf('## 1921 · 中共一大召开')
  const idx1978 = md.indexOf('## 1978 · 十一届三中全会')
  assert.ok(idx1840 > 0 && idx1840 < idx1921 && idx1921 < idx1978)
  assert.match(md, /\[史上第一\]/)
  assert.match(md, /不是在延安召开/)
})
