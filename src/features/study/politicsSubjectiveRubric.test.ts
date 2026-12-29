import test from 'node:test'
import assert from 'node:assert/strict'
import {
  POLITICS_RUBRIC_PROMPTS,
  buildSubjectiveGraderMarkdown,
  evaluateSubjectiveAnswer,
} from './politicsSubjectiveRubric'

test('空答卷得 0 分并给出结构建议', () => {
  const prompt = POLITICS_RUBRIC_PROMPTS[0]
  const res = evaluateSubjectiveAnswer(prompt, '')
  assert.equal(res.earnedScore, 0)
  assert.equal(res.coveragePercent, 0)
  assert.equal(res.missingPoints.length, prompt.rubricPoints.length)
})

test('全命中且分点作答获得满分并导出 Markdown', () => {
  const prompt = POLITICS_RUBRIC_PROMPTS[0]
  const answer = '第一，普遍性寓于特殊性之中。第二，坚持具体问题具体分析。第三，在一定条件下相互转化。第四，推进高质量发展与中国式现代化。'
  const res = evaluateSubjectiveAnswer(prompt, answer)
  assert.equal(res.earnedScore, 10)
  assert.equal(res.coveragePercent, 100)
  assert.equal(res.hasStructuredBullets, true)
  const md = buildSubjectiveGraderMarkdown(prompt, answer, res)
  assert.match(md, /10 \/ 10/)
  assert.match(md, /\[x\]/)
})
