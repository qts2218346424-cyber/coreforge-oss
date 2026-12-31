import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getActionOptionToneClasses,
  normalizeActionSheetPayload,
  openMobileActionSheet,
} from './mobileActionSheet.ts'

test('自动过滤空标签选项', () => {
  const res = normalizeActionSheetPayload({
    options: [
      { id: 'a', label: '   ' },
      { id: 'b', label: ' 删除 ' },
      { id: 'c', label: '' },
    ],
  })
  assert.deepEqual(
    res.options.map((o) => ({ id: o.id, label: o.label })),
    [{ id: 'b', label: '删除' }],
  )
})

test('未指定 cancelLabel 时自动回退为 取消', () => {
  const res = normalizeActionSheetPayload({
    options: [{ id: 'ok', label: '确认' }],
  })
  assert.equal(res.cancelLabel, '取消')
})

test('保留自定义 cancelLabel 与标题描述', () => {
  const res = normalizeActionSheetPayload({
    title: '  操作确认  ',
    message: '请选择下一步',
    cancelLabel: '暂不处理',
    options: [{ id: 'ok', label: '继续' }],
  })
  assert.equal(res.title, '操作确认')
  assert.equal(res.message, '请选择下一步')
  assert.equal(res.cancelLabel, '暂不处理')
})

test('选项 tone 默认为 default 且保留 description 与 disabled', () => {
  const res = normalizeActionSheetPayload({
    options: [
      { id: 'a', label: '查看', description: '只读预览', disabled: true },
      { id: 'b', label: '导出', tone: 'primary' },
    ],
  })
  assert.equal(res.options[0]?.tone, 'default')
  assert.equal(res.options[0]?.description, '只读预览')
  assert.equal(res.options[0]?.disabled, true)
  assert.equal(res.options[1]?.tone, 'primary')
  assert.equal(res.options[1]?.disabled, false)
})

test('三种 tone 返回各异样式类名', () => {
  const def = getActionOptionToneClasses('default')
  const pri = getActionOptionToneClasses('primary')
  const dng = getActionOptionToneClasses('danger')
  assert.notEqual(def, pri)
  assert.notEqual(pri, dng)
  assert.ok(dng.includes('rose'))
  assert.ok(pri.includes('indigo'))
})

test('无 window 环境下派发安全返回 false', () => {
  assert.equal(
    openMobileActionSheet({ options: [{ id: 'a', label: '测试' }] }),
    false,
  )
})

test('全部为空选项时不会触发无效动作', () => {
  const res = normalizeActionSheetPayload({
    options: [{ id: 'empty', label: '   ' }],
  })
  assert.equal(res.options.length, 0)
})
