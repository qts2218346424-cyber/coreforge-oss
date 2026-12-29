export interface GraphNodeInput {
  id: string
  label: string
  group?: string
  path?: string
  tags?: string[]
}

export interface GraphLinkInput {
  source: string | { id: string }
  target: string | { id: string }
}

export interface GraphHubItem {
  id: string
  label: string
  group: string
  degree: number
}

export interface GraphDistributionItem {
  name: string
  count: number
}

export interface GraphAnalyticsReport {
  totalNodes: number
  totalEdges: number
  avgDegree: number
  densityPct: number
  orphanCount: number
  orphanNodes: Array<{ id: string; label: string; group: string }>
  topHubs: GraphHubItem[]
  groupDistribution: GraphDistributionItem[]
  tagDistribution: GraphDistributionItem[]
  connectedComponents: number
}

function endpointId(endpoint: string | { id: string }): string {
  return typeof endpoint === 'string' ? endpoint : String(endpoint?.id || '')
}

export function analyzeKnowledgeGraph(
  nodes: GraphNodeInput[],
  links: GraphLinkInput[]
): GraphAnalyticsReport {
  const safeNodes = Array.isArray(nodes) ? nodes : []
  const safeLinks = Array.isArray(links) ? links : []
  const nodeMap = new Map<string, GraphNodeInput>()
  const adj = new Map<string, Set<string>>()

  for (const n of safeNodes) {
    if (!n?.id) continue
    nodeMap.set(n.id, n)
    adj.set(n.id, new Set<string>())
  }

  let totalEdges = 0
  const seenPairs = new Set<string>()
  for (const link of safeLinks) {
    const s = endpointId(link.source)
    const t = endpointId(link.target)
    if (!s || !t || s === t) continue
    if (!nodeMap.has(s) || !nodeMap.has(t)) continue
    const key = s < t ? `${s}\u0000${t}` : `${t}\u0000${s}`
    if (seenPairs.has(key)) continue
    seenPairs.add(key)
    adj.get(s)!.add(t)
    adj.get(t)!.add(s)
    totalEdges++
  }

  const totalNodes = nodeMap.size
  const avgDegree = totalNodes > 0 ? Math.round(((2 * totalEdges) / totalNodes) * 100) / 100 : 0
  const maxPossibleEdges = totalNodes > 1 ? (totalNodes * (totalNodes - 1)) / 2 : 0
  const densityPct =
    maxPossibleEdges > 0 ? Math.round((totalEdges / maxPossibleEdges) * 1000) / 10 : 0

  const orphanNodes: Array<{ id: string; label: string; group: string }> = []
  const hubs: GraphHubItem[] = []
  const groupCounts = new Map<string, number>()
  const tagCounts = new Map<string, number>()

  for (const [id, n] of nodeMap.entries()) {
    const deg = adj.get(id)?.size || 0
    const group = n.group || 'note'
    groupCounts.set(group, (groupCounts.get(group) || 0) + 1)
    if (Array.isArray(n.tags)) {
      for (const rawTag of n.tags) {
        const tag = String(rawTag || '').trim()
        if (tag) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
      }
    }
    if (deg === 0) {
      orphanNodes.push({ id, label: n.label || id, group })
    } else {
      hubs.push({ id, label: n.label || id, group, degree: deg })
    }
  }

  hubs.sort((a, b) => b.degree - a.degree || a.label.localeCompare(b.label, 'zh-CN'))

  // BFS 计算无向连通分量数量
  let connectedComponents = 0
  const visited = new Set<string>()
  for (const id of nodeMap.keys()) {
    if (visited.has(id)) continue
    connectedComponents++
    const queue = [id]
    visited.add(id)
    while (queue.length > 0) {
      const cur = queue.shift()!
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt)
          queue.push(nxt)
        }
      }
    }
  }

  const groupDistribution = Array.from(groupCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)

  const tagDistribution = Array.from(tagCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)

  return {
    totalNodes,
    totalEdges,
    avgDegree,
    densityPct,
    orphanCount: orphanNodes.length,
    orphanNodes,
    topHubs: hubs.slice(0, 10),
    groupDistribution,
    tagDistribution,
    connectedComponents,
  }
}

export function buildGraphAnalyticsMarkdown(report: GraphAnalyticsReport): string {
  const lines = [
    '# 知识图谱健康度诊断报告',
    '',
    '| 指标 | 数值 |',
    '| :--- | :--- |',
    `| 节点总数 | ${report.totalNodes} |`,
    `| 去重双链边数 | ${report.totalEdges} |`,
    `| 平均度数 | ${report.avgDegree} |`,
    `| 图谱密度 | ${report.densityPct}% |`,
    `| 连通分量 | ${report.connectedComponents} |`,
    `| 孤立节点数 | ${report.orphanCount} |`,
  ]
  if (report.topHubs.length > 0) {
    lines.push('', '## 核心枢纽知识点（Top 10）')
    report.topHubs.forEach((h, i) => {
      lines.push(`${i + 1}. **${h.label}**（度数 ${h.degree}）`)
    })
  }
  if (report.orphanNodes.length > 0) {
    lines.push('', '## 待连接孤立节点')
    report.orphanNodes.slice(0, 20).forEach(o => {
      lines.push(`- ${o.label}`)
    })
  }
  return lines.join('\n')
}
