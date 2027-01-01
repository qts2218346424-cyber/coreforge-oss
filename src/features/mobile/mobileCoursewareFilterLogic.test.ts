import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeChipLabels, sortChipsByCount, truncateChipLabel } from './mobileCoursewareFilterLogic'

test('mobileCoursewareFilterLogic：标签去重、空白过滤与数量上限裁剪', () => {
  const res = normalizeChipLabels(['  数据结构 ', '高数', '数据结构', '', '英语'], 3)
  assert.deepEqual(res, ['数据结构', '高数', '英语'])
})

test('mobileCoursewareFilterLogic：按计数降序排序并截断超长标签', () => {
  const sorted = sortChipsByCount([
    { id: 'a', label: '计组', count: 2 },
    { id: 'b', label: '高数', count: 5 },
  ])
  assert.equal(sorted[0].id, 'b')
  assert.ok(truncateChipLabel('这是一个非常非常长的移动端筛选胶囊名称', 10).endsWith('…'))
})
