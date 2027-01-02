export type EliminatedOptionsMap = Record<string, string[]>

export interface QuizStreakStats {
  answeredCount: number
  totalCount: number
  correctCount: number
  accuracyPct: number
  currentStreak: number
}

/**
 * 切换指定题目某个选项的「排除法划掉」状态
 */
export function toggleEliminatedOption(
  map: EliminatedOptionsMap,
  questionId: string,
  optionKey: string,
): EliminatedOptionsMap {
  const key = optionKey.trim().toUpperCase()
  const existing = map[questionId] || []
  const next = existing.includes(key)
    ? existing.filter(item => item !== key)
    : [...existing, key]

  if (next.length === 0) {
    const { [questionId]: _, ...rest } = map
    return rest
  }
  return { ...map, [questionId]: next }
}

/**
 * 清除指定题目的所有排除标记
 */
export function clearQuestionEliminated(
  map: EliminatedOptionsMap,
  questionId: string,
): EliminatedOptionsMap {
  if (!map[questionId]) return map
  const { [questionId]: _, ...rest } = map
  return rest
}

function normalizeChoice(raw: string): string {
  return (raw || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .sort()
    .join('')
}

/**
 * 计算本次刷题已答数、正确数、正确率及尾部连续答对题数
 */
export function computeQuizStreak(
  answers: Record<string, string>,
  questions: readonly { id: string; answer: string; type?: string }[],
): QuizStreakStats {
  let answeredCount = 0
  let correctCount = 0
  let currentStreak = 0

  for (const q of questions) {
    const rawUser = (answers[q.id] || '').trim()
    if (!rawUser) continue
    answeredCount += 1

    const isChoice = !q.type || q.type === 'choice' || q.type === 'single' || q.type === 'multi'
    const isRight = isChoice
      ? normalizeChoice(rawUser) === normalizeChoice(q.answer)
      : rawUser.toLowerCase() === (q.answer || '').trim().toLowerCase()

    if (isRight) {
      correctCount += 1
      currentStreak += 1
    } else {
      currentStreak = 0
    }
  }

  return {
    answeredCount,
    totalCount: questions.length,
    correctCount,
    accuracyPct: answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100),
    currentStreak,
  }
}
