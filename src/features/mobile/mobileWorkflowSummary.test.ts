import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  countHighPriorityPresets,
  filterWorkflowPresets,
  MOBILE_WORKFLOW_PRESETS,
} from './mobileWorkflowSummary'

describe('mobileWorkflowSummary', () => {
  it('默认包含 4 个工作流快捷预设', () => {
    assert.equal(MOBILE_WORKFLOW_PRESETS.length, 4)
  })

  it('countHighPriorityPresets 统计高优先级数量', () => {
    assert.equal(countHighPriorityPresets(MOBILE_WORKFLOW_PRESETS), 2)
  })

  it('空查询返回完整列表拷贝', () => {
    const all = filterWorkflowPresets(MOBILE_WORKFLOW_PRESETS, '   ')
    assert.equal(all.length, 4)
  })

  it('按名称或描述关键词筛选', () => {
    assert.equal(filterWorkflowPresets(MOBILE_WORKFLOW_PRESETS, '体检').length, 1)
    assert.equal(filterWorkflowPresets(MOBILE_WORKFLOW_PRESETS, 'wikilink')[0].id, 'repair')
  })

  it('关键词大小写不敏感匹配 id', () => {
    assert.equal(filterWorkflowPresets(MOBILE_WORKFLOW_PRESETS, 'TAGS')[0].id, 'tags')
  })

  it('无匹配时返回空数组', () => {
    assert.deepEqual(filterWorkflowPresets(MOBILE_WORKFLOW_PRESETS, '不存在关键词'), [])
  })
})
