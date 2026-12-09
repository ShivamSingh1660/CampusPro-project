import type {
  AptitudeSessionRecord,
  AptitudeTopicResult,
  MockTestDifficulty,
} from "@/features/analytics/types/analytics"
import type {
  ActiveMockTestSession,
  MockTestQuestion,
} from "@/features/mock-tests/types/mockTest"

export interface MockTestEvaluationResult {
  totalQuestions: number
  attempted: number
  correct: number
  incorrect: number
  unanswered: number
  score: number
  scorePercent: number
  accuracy: number
  topicBreakdown: AptitudeTopicResult[]
}

export interface MockTestGroupPerformance {
  label: string
  attempts: number
  averageScorePercent: number
  averageAccuracyPercent: number
}

export interface MockTestTopicAccuracy {
  topic: string
  attempted: number
  correct: number
  incorrect: number
  accuracy: number
}

export interface MockTestAnalyticsSummary {
  hasRecordedData: boolean
  testsCompleted: number
  averageScorePercent: number | null
  averageAccuracyPercent: number | null
  byCategory: MockTestGroupPerformance[]
  byDifficulty: MockTestGroupPerformance[]
  topicPerformance: MockTestTopicAccuracy[]
  weakTopics: MockTestTopicAccuracy[]
  recentTests: AptitudeSessionRecord[]
}

export function getRemainingSeconds(
  expiresAtMs: number,
  nowMs = Date.now()
): number {
  return Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
}

export function getTimeSpentSeconds(
  session: ActiveMockTestSession,
  nowMs = Date.now()
): number {
  const startedMs = Date.parse(session.startedAtIso)
  if (Number.isNaN(startedMs)) return 0
  const elapsed = Math.round((nowMs - startedMs) / 1000)
  return Math.max(0, Math.min(session.durationSeconds, elapsed))
}

export function evaluateMockTestAnswers(
  questions: MockTestQuestion[],
  answers: Record<number, number>
): MockTestEvaluationResult {
  let correct = 0
  let incorrect = 0
  let unanswered = 0

  const topicMap = new Map<
    string,
    { attempted: number; correct: number; incorrect: number }
  >()

  for (const q of questions) {
    const selected = answers[q.id]
    const stat = topicMap.get(q.topic) ?? {
      attempted: 0,
      correct: 0,
      incorrect: 0,
    }

    if (selected === undefined) {
      unanswered++
    } else {
      stat.attempted++
      if (selected === q.correctAnswer) {
        correct++
        stat.correct++
      } else {
        incorrect++
        stat.incorrect++
      }
    }

    topicMap.set(q.topic, stat)
  }

  const totalQuestions = questions.length
  const attempted = correct + incorrect
  const scorePercent =
    totalQuestions > 0 ? Math.round((correct / totalQuestions) * 1000) / 10 : 0
  const accuracy =
    attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : 0

  const topicBreakdown: AptitudeTopicResult[] = Array.from(
    topicMap.entries()
  ).map(([topic, stats]) => ({
    topic,
    ...stats,
  }))

  return {
    totalQuestions,
    attempted,
    correct,
    incorrect,
    unanswered,
    score: correct,
    scorePercent,
    accuracy,
    topicBreakdown,
  }
}

export function computeMockTestAnalyticsSummary(
  allSessions: AptitudeSessionRecord[]
): MockTestAnalyticsSummary {
  const mockTests = allSessions
    .filter((s) => s.sessionKind === "mock_test")
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))

  if (mockTests.length === 0) {
    return {
      hasRecordedData: false,
      testsCompleted: 0,
      averageScorePercent: null,
      averageAccuracyPercent: null,
      byCategory: [],
      byDifficulty: [],
      topicPerformance: [],
      weakTopics: [],
      recentTests: [],
    }
  }

  const avgScore =
    mockTests.reduce(
      (sum, s) =>
        sum + (s.totalQuestions > 0 ? (s.correct / s.totalQuestions) * 100 : 0),
      0
    ) / mockTests.length
  const averageScorePercent = Math.round(avgScore * 10) / 10

  const totalAttempted = mockTests.reduce((sum, s) => sum + s.attempted, 0)
  const totalCorrect = mockTests.reduce((sum, s) => sum + s.correct, 0)
  const averageAccuracyPercent =
    totalAttempted > 0
      ? Math.round((totalCorrect / totalAttempted) * 1000) / 10
      : 0

  const categoryAgg = new Map<string, AptitudeSessionRecord[]>()
  const difficultyAgg = new Map<MockTestDifficulty, AptitudeSessionRecord[]>()
  const topicAgg = new Map<
    string,
    { attempted: number; correct: number; incorrect: number }
  >()

  for (const test of mockTests) {
    const catLabel = test.categoryLabel || test.category
    const catList = categoryAgg.get(catLabel) ?? []
    catList.push(test)
    categoryAgg.set(catLabel, catList)

    const diffLabel: MockTestDifficulty = test.difficulty ?? "Mixed"
    const diffList = difficultyAgg.get(diffLabel) ?? []
    diffList.push(test)
    difficultyAgg.set(diffLabel, diffList)

    for (const tb of test.topicBreakdown) {
      const existing = topicAgg.get(tb.topic) ?? {
        attempted: 0,
        correct: 0,
        incorrect: 0,
      }
      existing.attempted += tb.attempted
      existing.correct += tb.correct
      existing.incorrect += tb.incorrect
      topicAgg.set(tb.topic, existing)
    }
  }

  const aggregateGroup = (
    label: string,
    items: AptitudeSessionRecord[]
  ): MockTestGroupPerformance => {
    const scoreAvg =
      items.reduce(
        (sum, s) =>
          sum + (s.totalQuestions > 0 ? (s.correct / s.totalQuestions) * 100 : 0),
        0
      ) / items.length
    const att = items.reduce((sum, s) => sum + s.attempted, 0)
    const cor = items.reduce((sum, s) => sum + s.correct, 0)
    return {
      label,
      attempts: items.length,
      averageScorePercent: Math.round(scoreAvg * 10) / 10,
      averageAccuracyPercent:
        att > 0 ? Math.round((cor / att) * 1000) / 10 : 0,
    }
  }

  const byCategory = Array.from(categoryAgg.entries()).map(([label, items]) =>
    aggregateGroup(label, items)
  )
  const byDifficulty = Array.from(difficultyAgg.entries()).map(([label, items]) =>
    aggregateGroup(label, items)
  )

  const topicPerformance: MockTestTopicAccuracy[] = Array.from(topicAgg.entries())
    .map(([topic, stats]) => ({
      topic,
      attempted: stats.attempted,
      correct: stats.correct,
      incorrect: stats.incorrect,
      accuracy:
        stats.attempted > 0
          ? Math.round((stats.correct / stats.attempted) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)

  const weakTopics = topicPerformance.filter(
    (t) => t.attempted > 0 && t.accuracy < 60
  )

  return {
    hasRecordedData: true,
    testsCompleted: mockTests.length,
    averageScorePercent,
    averageAccuracyPercent,
    byCategory,
    byDifficulty,
    topicPerformance,
    weakTopics,
    recentTests: mockTests,
  }
}
