import {
  aptitudeProgressRepository,
  type AptitudeProgressRepository,
} from "@/features/analytics/services/aptitudeProgressRepository"
import type {
  AptitudeSessionRecord,
  MockTestDifficulty,
} from "@/features/analytics/types/analytics"
import {
  mockTestCatalogRepository,
  type MockTestCatalogRepository,
} from "@/features/mock-tests/services/mockTestCatalogRepository"
import {
  testSessionRepository,
  type TestSessionRepository,
} from "@/features/mock-tests/services/testSessionRepository"
import type {
  ActiveMockTestSession,
  MockTestCategoryDefinition,
  MockTestCategoryId,
  MockTestQuestion,
  StartMockTestConfig,
} from "@/features/mock-tests/types/mockTest"
import {
  evaluateMockTestAnswers,
  getTimeSpentSeconds,
} from "@/features/mock-tests/utils/mockTestCalculations"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"
import { createStableId } from "@/shared/utils/formatters"

export class MockTestService {
  private readonly catalogRepo: MockTestCatalogRepository
  private readonly sessionRepo: TestSessionRepository
  private readonly resultRepo: AptitudeProgressRepository
  private readonly submittingLocks = new Set<string>()

  constructor(
    catalogRepo: MockTestCatalogRepository,
    sessionRepo: TestSessionRepository,
    resultRepo: AptitudeProgressRepository
  ) {
    this.catalogRepo = catalogRepo
    this.sessionRepo = sessionRepo
    this.resultRepo = resultRepo
  }

  async getCategories(): Promise<MockTestCategoryDefinition[]> {
    return this.catalogRepo.getCategories()
  }

  async getAvailableQuestions(
    category: MockTestCategoryId,
    difficulty: MockTestDifficulty
  ): Promise<MockTestQuestion[]> {
    return this.catalogRepo.getQuestionsForConfig(category, difficulty)
  }

  async startTest(
    config: StartMockTestConfig,
    userId = getCurrentUserContext().id
  ): Promise<{ session: ActiveMockTestSession; questions: MockTestQuestion[] }> {
    const pool = await this.catalogRepo.getQuestionsForConfig(
      config.category,
      config.difficulty
    )
    if (pool.length === 0) {
      throw new Error(
        `No questions are currently available for ${config.category} (${config.difficulty}).`
      )
    }

    const clampedCount = Math.max(1, Math.min(config.questionCount, pool.length))
    const selectedQuestions = pool.slice(0, clampedCount)
    const durationMinutes = Math.max(1, config.durationMinutes)
    const durationSeconds = durationMinutes * 60
    const nowMs = Date.now()

    const session: ActiveMockTestSession = {
      id: createStableId("mtsess"),
      userId,
      category: config.category,
      testName: `${config.category} (${config.difficulty})`,
      difficulty: config.difficulty,
      questionIds: selectedQuestions.map((q) => q.id),
      answers: {},
      markedForReview: [],
      currentIndex: 0,
      durationSeconds,
      startedAtIso: new Date(nowMs).toISOString(),
      expiresAtMs: nowMs + durationSeconds * 1000,
      submitted: false,
    }

    await this.sessionRepo.saveActiveSession(session)
    return { session, questions: selectedQuestions }
  }

  async getActiveSessionWithQuestions(userId = getCurrentUserContext().id): Promise<{
    session: ActiveMockTestSession
    questions: MockTestQuestion[]
  } | null> {
    const session = await this.sessionRepo.getActiveSession(userId)
    if (!session) return null
    const questions = await this.catalogRepo.getQuestionsByIds(session.questionIds)
    if (questions.length === 0) {
      await this.sessionRepo.clearActiveSession(userId)
      return null
    }
    return { session, questions }
  }

  async updateActiveSession(
    session: ActiveMockTestSession
  ): Promise<ActiveMockTestSession> {
    return this.sessionRepo.saveActiveSession(session)
  }

  async submitActiveSession(
    userId = getCurrentUserContext().id,
    nowMs = Date.now()
  ): Promise<AptitudeSessionRecord> {
    const active = await this.sessionRepo.getActiveSession(userId)
    if (!active) {
      throw new Error("No active mock test session to submit.")
    }

    if (active.submitted || this.submittingLocks.has(active.id)) {
      throw new Error("This mock test session has already been submitted.")
    }

    this.submittingLocks.add(active.id)
    try {
      // Mark submitted immediately in storage to prevent duplicate submissions
      await this.sessionRepo.saveActiveSession({ ...active, submitted: true })

      const questions = await this.catalogRepo.getQuestionsByIds(active.questionIds)
      const evaluation = evaluateMockTestAnswers(questions, active.answers)
      const timeSpentSeconds = getTimeSpentSeconds(active, nowMs)

      const categoryValue =
        active.category === "Quantitative Aptitude" ||
        active.category === "Logical Reasoning" ||
        active.category === "Verbal Ability"
          ? active.category
          : "Mixed"

      const recorded = await this.resultRepo.recordSession({
        userId,
        category: categoryValue,
        mode: "timed",
        totalQuestions: evaluation.totalQuestions,
        attempted: evaluation.attempted,
        correct: evaluation.correct,
        incorrect: evaluation.incorrect,
        unanswered: evaluation.unanswered,
        accuracy: evaluation.accuracy,
        timeSpentSeconds,
        topicBreakdown: evaluation.topicBreakdown,
        completedAt: new Date(nowMs).toISOString(),
        sessionKind: "mock_test",
        testName: active.testName,
        categoryLabel: active.category,
        difficulty: active.difficulty,
        configuredDurationSeconds: active.durationSeconds,
        questionIds: active.questionIds,
        answers: active.answers,
      })

      await this.sessionRepo.clearActiveSession(userId)
      return recorded
    } finally {
      this.submittingLocks.delete(active.id)
    }
  }

  async abandonActiveSession(userId = getCurrentUserContext().id): Promise<void> {
    await this.sessionRepo.clearActiveSession(userId)
  }

  async getTestHistory(
    userId = getCurrentUserContext().id
  ): Promise<AptitudeSessionRecord[]> {
    const all = await this.resultRepo.getAllByUser(userId)
    return all.filter((item) => item.sessionKind === "mock_test")
  }

  async getResultReview(
    sessionId: string,
    userId = getCurrentUserContext().id
  ): Promise<{
    result: AptitudeSessionRecord
    questions: MockTestQuestion[]
  } | null> {
    const result = await this.resultRepo.getById(sessionId, userId)
    if (!result) return null
    const questions = result.questionIds
      ? await this.catalogRepo.getQuestionsByIds(result.questionIds)
      : []
    return { result, questions }
  }
}

export const mockTestService = new MockTestService(
  mockTestCatalogRepository,
  testSessionRepository,
  aptitudeProgressRepository
)
