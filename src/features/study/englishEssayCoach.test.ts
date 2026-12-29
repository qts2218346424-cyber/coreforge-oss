import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeEssayStyle, buildEssayCoachMarkdown } from './englishEssayCoach'

test('空稿返回 0 分与 empty 状态', () => {
  const report = analyzeEssayStyle('   ', 'english_1', 'big_essay')
  assert.equal(report.wordStatus, 'empty')
  assert.equal(report.wordCount, 0)
  assert.equal(report.styleScore, 0)
  assert.equal(report.targetMin, 160)
  assert.equal(report.targetMax, 200)
  assert.ok(report.recommendedConnectors.length > 0)
})

test('短稿触发 too_short 预警并提示差额词数', () => {
  const text = 'Nowadays many students like reading books. Reading is useful. It helps people learn more.'
  const report = analyzeEssayStyle(text, 'english_2', 'big_essay')
  assert.equal(report.wordStatus, 'too_short')
  assert.equal(report.targetMin, 150)
  assert.equal(report.targetMax, 180)
  assert.ok(report.suggestions.some((s) => s.includes('还差')))
})

test('高分达标英语作文获得 >= 75 分并命中衔接词与复杂句', () => {
  const essay = `
    As is vividly depicted in the cartoon, a young graduate stands confidently before two diverging pathways labeled innovation and stability.
    From my perspective, this illustration highlights a crucial mindset that shapes personal growth in a rapidly evolving society.
    First and foremost, embracing creative challenges empowers individuals to unlock latent potential.
    For instance, numerous pioneering entrepreneurs transformed uncertain environments into remarkable breakthroughs because they refused to settle for passive routines.
    Moreover, continuous reflection enables learners to refine critical judgment, which eventually fosters resilience against unforeseen setbacks.
    Nevertheless, blind risk-taking without practical preparation may lead to unnecessary frustration; therefore, thoughtful planning remains equally indispensable.
    On the one hand, cultivating technical competence establishes a solid foundation for career progression.
    On the other hand, maintaining curiosity encourages lifelong adaptation across shifting industries.
    Consequently, balancing ambition with disciplined execution yields sustainable fulfillment rather than fleeting success.
    In conclusion, only when we confront unfamiliar opportunities with courage and wisdom can we realize genuine personal value and contribute meaningfully to our communities.
  `
  const report = analyzeEssayStyle(essay, 'english_1', 'big_essay')
  assert.equal(report.wordStatus, 'ideal')
  assert.ok(report.matchedConnectors.includes('from my perspective'))
  assert.ok(report.matchedConnectors.includes('moreover'))
  assert.ok(report.matchedConnectors.includes('consequently'))
  assert.ok(report.matchedConnectors.includes('in conclusion'))
  assert.ok(report.complexClauseCount >= 3)
  assert.ok(report.styleScore >= 75, `expected score >= 75, got ${report.styleScore}`)
})

test('过长稿触发 too_long 预警并检出高频重复词', () => {
  const repeated = Array.from({ length: 6 }, () => 'education improves society').join('. ')
  const filler = Array.from({ length: 40 }, (_, i) => `distinct${i} concept${i} value${i} method${i}`).join(' ')
  const report = analyzeEssayStyle(`${repeated}. ${filler}.`, 'english_1', 'small_letter')
  assert.equal(report.wordStatus, 'too_long')
  assert.equal(report.targetMin, 100)
  assert.equal(report.targetMax, 130)
  assert.ok(report.overusedWords.some((item) => item.word === 'education' && item.count >= 4))
})

test('Markdown 导出包含关键诊断字段与草稿内容', () => {
  const sample = 'From my perspective, lifelong learning matters because technology changes quickly. In conclusion, we should stay curious.'
  const report = analyzeEssayStyle(sample, 'english_2', 'small_letter')
  const md = buildEssayCoachMarkdown('2025 英语二小作文', '英语二 · 小作文', sample, report)
  assert.match(md, /考研英语作文自检复盘单/)
  assert.match(md, /2025 英语二小作文/)
  assert.match(md, /提分优化建议/)
  assert.match(md, /From my perspective/)
})
