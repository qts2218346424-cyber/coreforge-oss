export interface GraphNodeLite {
  id: string
  label?: string
  name?: string
  group?: string
}

export interface GraphLinkLite {
  source: string | { id: string }
  target: string | { id: string }
}

export interface PathNodeStep {
  id: string
  label: string
  group?: string
}

export interface LearningPathResult {
  found: boolean
  hops: number
  path: PathNodeStep[]
  reachableCount: number
}

function resolveEndpointId(endpoint: string | { id: string }): string {
  return typeof endpoint === 'string' ? endpoint : String(endpoint?.id || '')
}

export function findShortestLearningPath(
  nodes: readonly GraphNodeLite[],
  links: readonly GraphLinkLite[],
  startId: string,
  endId: string
): LearningPathResult {
  const nodeMap = new Map<string, GraphNodeLite>()
  const adj = new Map<string, Set<string>>()

  for (const n of nodes || []) {
    if (!n || !n.id) continue
    nodeMap.set(n.id, n)
    if (!adj.has(n.id)) adj.set(n.id, new Set())
  }

  for (const l of links || []) {
    if (!l) continue
    const s = resolveEndpointId(l.source)
    const t = resolveEndpointId(l.target)
    if (!s || !t || s === t) continue
    if (!nodeMap.has(s) || !nodeMap.has(t)) continue
    adj.get(s)!.add(t)
    adj.get(t)!.add(s)
  }

  if (!nodeMap.has(startId) || !nodeMap.has(endId)) {
    return { found: false, hops: -1, path: [], reachableCount: 0 }
  }

  const toStep = (id: string): PathNodeStep => {
    const n = nodeMap.get(id)!
    return { id, label: n.label || n.name || id, group: n.group }
  }

  if (startId === endId) {
    return { found: true, hops: 0, path: [toStep(startId)], reachableCount: 1 }
  }

  const visited = new Set<string>([startId])
  const prev = new Map<string, string>()
  const queue: string[] = [startId]
  let found = false

  while (queue.length > 0) {
    const curr = queue.shift()!
    for (const next of adj.get(curr) || []) {
      if (visited.has(next)) continue
      visited.add(next)
      prev.set(next, curr)
      if (next === endId) {
        found = true
        break
      }
      queue.push(next)
    }
    if (found) break
  }

  if (!found) {
    return { found: false, hops: -1, path: [], reachableCount: visited.size }
  }

  const chain: string[] = []
  let cur: string | undefined = endId
  while (cur) {
    chain.push(cur)
    if (cur === startId) break
    cur = prev.get(cur)
  }
  chain.reverse()

  return {
    found: true,
    hops: Math.max(0, chain.length - 1),
    path: chain.map(toStep),
    reachableCount: visited.size,
  }
}

export function buildLearningPathMarkdown(result: LearningPathResult): string {
  if (!result.found) {
    return `# 知识图谱学习路径规划\n\n未找到两考点间的连通路径（从起点可达 ${result.reachableCount} 个节点）。\n`
  }
  const lines: string[] = [
    `# 知识图谱最短学习路径（${result.hops} 跳）`,
    ``,
    `起点：**${result.path[0]?.label}** → 终点：**${result.path[result.path.length - 1]?.label}**`,
    ``,
    `## 串联复习顺序`,
    ...result.path.map((step, idx) => `${idx + 1}. **${step.label}**${step.group ? `（\`${step.group}\`）` : ''}`),
    ``,
  ]
  return lines.join('\n')
}
