import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_SHARE_TITLE,
  MAX_SHARE_SNIPPET_LEN,
  buildMobileSharePayload,
  formatClipboardShareText,
  isNativeShareSupported,
} from './mobileShareSheet.ts'

test('isNativeShareSupported 正确探测能力与空值', () => {
  assert.equal(isNativeShareSupported({ share: async () => {} }), true)
  assert.equal(isNativeShareSupported({}), false)
  assert.equal(isNativeShareSupported(null), false)
})

test('缺省标题自动回退默认值', () => {
  const p = buildMobileSharePayload({ origin: 'https://claudexxb.online', path: '/editor' })
  assert.equal(p.title, DEFAULT_SHARE_TITLE)
  assert.equal(p.url, 'https://claudexxb.online/editor')
})

test('超 80 字摘要自动折叠空白并截断省略', () => {
  const longText = `  ${'考研数学'.repeat(30)}  `
  const p = buildMobileSharePayload({ title: '高数笔记', noteSnippet: longText })
  assert.equal(p.text.length, MAX_SHARE_SNIPPET_LEN)
  assert.ok(p.text.endsWith('…'))
})

test('相对路径与 origin 正确拼接规范 URL', () => {
  const p = buildMobileSharePayload({
    origin: 'https://claudexxb.online/',
    path: 'quiz?domain=cs_408',
  })
  assert.equal(p.url, 'https://claudexxb.online/quiz?domain=cs_408')
})

test('完整 http/https URL 原样透传不重复拼接', () => {
  const p = buildMobileSharePayload({
    origin: 'https://other.example',
    path: 'https://claudexxb.online/notes/1',
  })
  assert.equal(p.url, 'https://claudexxb.online/notes/1')
})

test('formatClipboardShareText 生成多行剪贴板文本', () => {
  const formatted = formatClipboardShareText({
    title: 'PV 原语总结',
    text: '信号量同步模板',
    url: 'https://claudexxb.online/editor',
  })
  assert.equal(formatted, 'PV 原语总结\n信号量同步模板\nhttps://claudexxb.online/editor')
})

test('空值参数安全返回合法对象', () => {
  const p = buildMobileSharePayload({})
  assert.equal(p.title, DEFAULT_SHARE_TITLE)
  assert.equal(p.url, '/')
  assert.ok(p.text.length > 0)
})
