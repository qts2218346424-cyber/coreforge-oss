import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMobileFileQuickChips,
  formatCompactFilePath,
  summarizeMobileFileTree,
} from './mobileFileTreeFilter.ts'

test('支持 POSIX 与 Windows 路径分隔符提取文件名与父目录', () => {
  assert.deepEqual(formatCompactFilePath('408/操作系统/PV原语.md'), {
    label: 'PV原语',
    folderHint: '操作系统',
  })
  assert.deepEqual(formatCompactFilePath('数学\\高数\\泰勒公式.markdown'), {
    label: '泰勒公式',
    folderHint: '高数',
  })
})

test('自动清理常见文档扩展名并保留根目录无父目录提示', () => {
  assert.deepEqual(formatCompactFilePath('速查表.txt'), {
    label: '速查表',
    folderHint: '',
  })
  assert.deepEqual(formatCompactFilePath('  '), {
    label: '未命名',
    folderHint: '',
  })
})

test('超长标题按上限截断并追加省略号', () => {
  const res = formatCompactFilePath('计算机网络/传输层TCP拥塞控制四阶段详解与例题.md', 10)
  assert.equal(res.label.length, 10)
  assert.ok(res.label.endsWith('…'))
  assert.equal(res.folderHint, '计算机网络')
})

test('置顶路径优先且与最近访问去重合并', () => {
  const chips = buildMobileFileQuickChips(
    ['a/置顶1.md', 'b/共享.md'],
    ['b/共享.md', 'c/最近1.md', 'd/最近2.md'],
  )
  assert.deepEqual(
    chips.map((c) => c.path),
    ['a/置顶1.md', 'b/共享.md', 'c/最近1.md', 'd/最近2.md'],
  )
})

test('超出上限 6 条时裁剪多余项', () => {
  const chips = buildMobileFileQuickChips(
    ['1.md', '2.md', '3.md'],
    ['4.md', '5.md', '6.md', '7.md', '8.md'],
    6,
  )
  assert.equal(chips.length, 6)
  assert.equal(chips[5]?.path, '6.md')
})

test('空列表或上限为 0 时返回空数组', () => {
  assert.deepEqual(buildMobileFileQuickChips([], []), [])
  assert.deepEqual(buildMobileFileQuickChips(['1.md'], ['2.md'], 0), [])
})

test('summarizeMobileFileTree 对负数与非有限值安全钳位为 0', () => {
  assert.deepEqual(
    summarizeMobileFileTree({ files: 18, folders: -3 }, 2, Number.NaN),
    { totalFiles: 18, totalFolders: 0, pinnedCount: 2, recentCount: 0 },
  )
})
