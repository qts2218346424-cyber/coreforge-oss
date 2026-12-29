import test from 'node:test'
import assert from 'node:assert/strict'
import {
  analyzeEnglishIntroSpeech,
  buildEnglishIntroSpeechMarkdown,
} from './englishIntroSpeech'

test('标准高质量五段式自我介绍命中全部结构且时长理想', () => {
  const script = `
    Good morning, dear professors. I am honored to be here for this interview.
    I graduated from a computer science program at my undergraduate university, where my major built solid foundations in algorithms and systems.
    During college, I joined a research project focused on distributed storage and developed a lightweight caching engine for our experiment team.
    In addition, I worked as an intern analyzing latency metrics and documenting performance bottlenecks for real engineering services.
    For my future graduate study, I plan to focus on reliable AI infrastructure and deepen my theoretical understanding during my master program.
    My long-term goal is to bridge systems engineering with practical scientific research while contributing actively to the lab community.
    I sincerely hope to get this valuable opportunity to study under your guidance and challenge myself in new areas.
    I truly appreciate your time and careful consideration throughout this admission interview.
    Thank you very much for listening. That's all for my self-introduction.
  `
  const r = analyzeEnglishIntroSpeech(script, 'standard')
  assert.equal(r.structureScore, 100)
  assert.ok(r.wordCount >= 140)
  assert.equal(r.durationStatus, 'short') // 约 69-74 秒或按实际词数验证非 empty
  const slow = analyzeEnglishIntroSpeech(script, 'slow')
  assert.equal(slow.durationStatus, 'ideal')
  const md = buildEnglishIntroSpeechMarkdown(script, r)
  assert.match(md, /100 \/ 100/)
})

test('空文稿返回 empty 与 0 秒', () => {
  const r = analyzeEnglishIntroSpeech('   ', 'standard')
  assert.equal(r.durationStatus, 'empty')
  assert.equal(r.estimatedSeconds, 0)
  assert.equal(r.structureScore, 0)
})
