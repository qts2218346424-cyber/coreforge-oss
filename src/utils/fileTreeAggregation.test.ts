import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregateFileTree, filterNodesByExtension } from './fileTreeAggregation'

const TREE = [
  {
    name: '408',
    path: '408',
    type: 'folder',
    children: [
      { name: '操作系统.md', path: '408/操作系统.md', type: 'file' },
      { name: '真题.pdf', path: '408/真题.pdf', type: 'file' },
      { name: '演示.html', path: '408/演示.html', type: 'file' },
    ],
  },
  {
    name: '空目录',
    path: '空目录',
    type: 'folder',
    children: [{ name: '杂项.txt', path: '空目录/杂项.txt', type: 'file' }],
  },
]

test('准确递归统计各类型文件数与目录数', () => {
  const agg = aggregateFileTree(TREE)
  assert.equal(agg.totalFolders, 2)
  assert.equal(agg.totalFiles, 4)
  assert.equal(agg.byExt.md, 1)
  assert.equal(agg.byExt.pdf, 1)
  assert.equal(agg.byExt.html, 1)
  assert.equal(agg.byExt.other, 1)
})

test('按后缀过滤并自动剪枝不包含匹配项的父目录', () => {
  const pdfTree = filterNodesByExtension(TREE, 'pdf')
  assert.equal(pdfTree.length, 1)
  assert.equal(pdfTree[0].name, '408')
  assert.equal(pdfTree[0].children?.length, 1)
  assert.equal(pdfTree[0].children?.[0].name, '真题.pdf')
})
