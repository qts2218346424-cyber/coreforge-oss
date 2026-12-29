import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildChatMarkdownTranscript,
  computeChatStats,
  extractChatOutline,
} from './chatExportUtils'

test('chatExportUtils: 空会话安全返回零统计与空大纲', () => {
  assert.deepEqual(extractChatOutline([]), [])
  assert.deepEqual(computeChatStats([]), {
    totalMessages: 0,
    userTurns: 0,
    assistantTurns: 0,
    totalChars: 0,
  })
})

test('chatExportUtils: 提取用户提问大纲、截断预览并生成完整 Markdown 纪要', () => {
  const longQ = '请用最通俗的语言对比操作系统中死锁预防、死锁避免（银行家算法）与死锁检测恢复的核心差异，并给出408历年常考陷阱'
  const msgs = [
    { role: 'user', content: longQ },
    { role: 'assistant', content: '三者的核心区别在于干预时机。' },
    { role: 'user', content: '给出银行家算法安全性检查步骤' },
    { role: 'assistant', content: '1. 初始化 Work=Available；2. 寻找 Finish=false 且 Need<=Work。' },
  ]

  const outline = extractChatOutline(msgs)
  assert.equal(outline.length, 2)
  assert.equal(outline[0].index, 1)
  assert.ok(outline[0].preview.endsWith('…'))
  assert.equal(outline[1].messageIndex, 2)

  const stats = computeChatStats(msgs)
  assert.equal(stats.userTurns, 2)
  assert.equal(stats.assistantTurns, 2)
  assert.ok(stats.totalChars > 50)

  const md = buildChatMarkdownTranscript(msgs, '408 OS 死锁答疑')
  assert.match(md, /# 408 OS 死锁答疑/)
  assert.match(md, /## 提问目录/)
  assert.match(md, /## 完整对话实录/)
  assert.match(md, /银行家算法安全性检查步骤/)
})
