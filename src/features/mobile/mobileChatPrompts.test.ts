import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  mergeMobilePromptDraft,
  MOBILE_CHAT_QUICK_PROMPTS,
} from './mobileChatPrompts'

describe('mobileChatPrompts', () => {
  it('内置 5 条高频快捷提问模板', () => {
    assert.equal(MOBILE_CHAT_QUICK_PROMPTS.length, 5)
  })

  it('空草稿直接填入新提问文案', () => {
    assert.equal(mergeMobilePromptDraft('', '今日复盘'), '今日复盘')
  })

  it('已有草稿时换行追加新提问文案', () => {
    assert.equal(mergeMobilePromptDraft('高数极限题', '请分步推导'), '高数极限题\n请分步推导')
  })

  it('重复点击相同模板不会重复堆叠', () => {
    const once = mergeMobilePromptDraft('', '请分步推导')
    const twice = mergeMobilePromptDraft(once, '请分步推导')
    assert.equal(twice, '请分步推导')
  })

  it('空白 promptText 保持原草稿不变', () => {
    assert.equal(mergeMobilePromptDraft('原草稿', '   '), '原草稿')
  })

  it('去除草稿尾部多余空格再拼接', () => {
    assert.equal(mergeMobilePromptDraft('题目如下   ', '帮我拆解'), '题目如下\n帮我拆解')
  })
})
