import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cycleMobileCodeFontSize,
  describeCodeLength,
  getMobileCodeContentClasses,
  getMobileCodeFontLabel,
} from './mobileCodeBlockPrefs.ts'

test('字号按 小 -> 中 -> 大 -> 小 循环切换', () => {
  assert.equal(cycleMobileCodeFontSize('sm'), 'md')
  assert.equal(cycleMobileCodeFontSize('md'), 'lg')
  assert.equal(cycleMobileCodeFontSize('lg'), 'sm')
})

test('中文字号标签映射准确', () => {
  assert.equal(getMobileCodeFontLabel('sm'), '小')
  assert.equal(getMobileCodeFontLabel('md'), '中')
  assert.equal(getMobileCodeFontLabel('lg'), '大')
})

test('自动换行开启与关闭返回不同类名', () => {
  const wrapped = getMobileCodeContentClasses({ wrap: true, fontSize: 'md' })
  const unwrapped = getMobileCodeContentClasses({ wrap: false, fontSize: 'md' })
  assert.ok(wrapped.includes('whitespace-pre-wrap'))
  assert.ok(wrapped.includes('break-words'))
  assert.ok(unwrapped.includes('whitespace-pre'))
  assert.equal(unwrapped.includes('break-words'), false)
})

test('三档字号返回互不相同的字号类名', () => {
  const sm = getMobileCodeContentClasses({ wrap: false, fontSize: 'sm' })
  const md = getMobileCodeContentClasses({ wrap: false, fontSize: 'md' })
  const lg = getMobileCodeContentClasses({ wrap: false, fontSize: 'lg' })
  assert.notEqual(sm, md)
  assert.notEqual(md, lg)
  assert.notEqual(sm, lg)
})

test('describeCodeLength 正确划分短/中/长代码', () => {
  assert.equal(describeCodeLength(1), '短片段')
  assert.equal(describeCodeLength(10), '短片段')
  assert.equal(describeCodeLength(11), '中等代码')
  assert.equal(describeCodeLength(40), '中等代码')
  assert.equal(describeCodeLength(41), '长代码')
})

test('零或负数行数安全归类为短片段', () => {
  assert.equal(describeCodeLength(0), '短片段')
  assert.equal(describeCodeLength(-5), '短片段')
  assert.equal(describeCodeLength(Number.NaN), '短片段')
})

test('组合状态类名格式整洁无多余空白', () => {
  const cls = getMobileCodeContentClasses({ wrap: true, fontSize: 'lg' })
  assert.equal(cls, 'text-[13px] whitespace-pre-wrap break-words')
})
