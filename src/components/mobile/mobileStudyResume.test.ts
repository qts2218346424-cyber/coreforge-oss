import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMobileStudyResumeModel,
  formatResumeRelativeTime,
  truncateResumeTitle,
} from './mobileStudyResume'

test('无最近阅读记录时返回启程引导文案与计数格式化', () => {
  const model = buildMobileStudyResumeModel({
    recentHandout: null,
    dueCount: 0,
    weakCount: 3,
  })
  assert.equal(model.hasRecent, false)
  assert.equal(model.title, '开始第一篇高频讲义')
  assert.equal(model.ctaLabel, '立即开始')
  assert.equal(model.dueLabel, '暂无待复习')
  assert.equal(model.weakLabel, '薄弱考点 3')
})

test('有最近阅读记录时截断超长标题并生成相对时间摘要', () => {
  const now = 1_700_000_000_000
  const model = buildMobileStudyResumeModel({
    recentHandout: {
      id: 'ds-avl',
      title: 'AVL 平衡二叉树自平衡旋转与时间复杂度高频真题深度精讲',
      subject: '数据结构',
      domain: 'cs_408',
      lastReadAt: now - 15 * 60 * 1000,
      readCount: 3,
      nextReviewAt: now + 86_400_000,
    },
    dueCount: 5,
    weakCount: 2,
    now,
  })
  assert.equal(model.hasRecent, true)
  assert.equal(model.badgeLabel, '数据结构')
  assert.ok(model.title.endsWith('…'))
  assert.ok(model.title.length <= 20)
  assert.equal(model.subtitle, '15 分钟前 · 已读 3 次')
  assert.equal(model.ctaLabel, '一键续学')
  assert.equal(model.dueLabel, '待复习 5')
  assert.equal(model.weakLabel, '薄弱考点 2')
})

test('truncateResumeTitle 与 formatResumeRelativeTime 边界表现正确', () => {
  assert.equal(truncateResumeTitle('操作系统 PV 操作', 20), '操作系统 PV 操作')
  const now = 1_700_000_000_000
  assert.equal(formatResumeRelativeTime(now - 10_000, now), '刚刚阅读')
  assert.equal(formatResumeRelativeTime(now - 3 * 3600_000, now), '3 小时前')
  assert.equal(formatResumeRelativeTime(now - 2 * 86400_000, now), '2 天前')
})
