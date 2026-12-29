export interface ReadinessInput {
  dailyFocusMinutes: number
  targetFocusMinutes?: number
  tasksDone: number
  tasksTotal: number
  recentAccuracyPct: number | null
  pendingMistakes: number
  dueFlashcards: number
}

export type ReadinessGrade = '冲刺领跑' | '稳步推进' | '需要加压' | '刚刚起步'

export interface ReadinessBreakdown {
  overallScore: number
  grade: ReadinessGrade
  dimensions: {
    execution: number
    focus: number
    accuracy: number
    backlog: number
  }
  nextAction: string
}

function clamp100(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(100, Math.round(n)))
}

export function computeReadinessIndex(input: ReadinessInput): ReadinessBreakdown {
  const targetMins = Math.max(30, Number(input.targetFocusMinutes) || 120)
  const focus = clamp100((Math.max(0, Number(input.dailyFocusMinutes) || 0) / targetMins) * 100)
  const execution =
    input.tasksTotal > 0 ? clamp100((Math.max(0, input.tasksDone) / input.tasksTotal) * 100) : 0
  const accuracy =
    input.recentAccuracyPct === null ? 60 : clamp100(input.recentAccuracyPct)
  const totalBacklog = Math.max(0, Number(input.pendingMistakes) || 0) + Math.max(0, Number(input.dueFlashcards) || 0)
  const backlog = clamp100(100 - totalBacklog * 2.5)

  const overallScore = clamp100(
    execution * 0.3 + focus * 0.25 + accuracy * 0.25 + backlog * 0.2
  )

  const grade: ReadinessGrade =
    overallScore >= 85
      ? '冲刺领跑'
      : overallScore >= 65
        ? '稳步推进'
        : overallScore >= 40
          ? '需要加压'
          : '刚刚起步'

  let nextAction = '保持当前节奏，晚上花 10 分钟复盘今日错题即可。'
  if (backlog < 50) {
    nextAction = `待复习积压 ${totalBacklog} 项，建议优先清理错题重测与到期闪卡。`
  } else if (execution < 50) {
    nextAction = '今日任务完成度偏低，建议先攻克 1 项核心真题任务打开手感。'
  } else if (focus < 50) {
    nextAction = '今日专注时长暂未过半，开启 1 轮 25 分钟番茄钟进入心流。'
  } else if (accuracy < 60) {
    nextAction = '近期正确率有波动，建议暂缓刷量，回头拆解错因并沉淀笔记。'
  }

  return {
    overallScore,
    grade,
    dimensions: { execution, focus, accuracy, backlog },
    nextAction,
  }
}

export function buildDailyReadinessMarkdown(
  result: ReadinessBreakdown,
  dateLabel?: string
): string {
  const day =
    dateLabel ||
    (() => {
      const d = new Date()
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    })()
  return [
    `# 今日备考健康度战报（${day}）`,
    '',
    `- **综合指数**：${result.overallScore} / 100（${result.grade}）`,
    `- **任务执行力**：${result.dimensions.execution}%`,
    `- **专注达成度**：${result.dimensions.focus}%`,
    `- **答题准确度**：${result.dimensions.accuracy}%`,
    `- **积压健康度**：${result.dimensions.backlog}%`,
    '',
    `> 下一步建议：${result.nextAction}`,
  ].join('\n')
}
