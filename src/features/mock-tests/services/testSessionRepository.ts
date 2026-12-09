import type { MockTestDifficulty } from "@/features/analytics/types/analytics"
import type {
  ActiveMockTestSession,
  MockTestCategoryId,
} from "@/features/mock-tests/types/mockTest"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"

export interface TestSessionRepository {
  getActiveSession(userId: string): Promise<ActiveMockTestSession | null>
  saveActiveSession(session: ActiveMockTestSession): Promise<ActiveMockTestSession>
  clearActiveSession(userId: string): Promise<void>
}

const ACTIVE_SESSION_VERSION = 1

const VALID_DIFFICULTIES: ReadonlySet<MockTestDifficulty> = new Set([
  "Mixed",
  "Easy",
  "Medium",
  "Hard",
])

function validateActiveSession(raw: unknown): ActiveMockTestSession | null {
  if (raw === null) return null
  if (typeof raw !== "object") return null
  const r = raw as Record<string, unknown>

  if (
    typeof r.id !== "string" ||
    !r.id ||
    typeof r.userId !== "string" ||
    !r.userId ||
    typeof r.category !== "string" ||
    typeof r.testName !== "string" ||
    typeof r.difficulty !== "string" ||
    !VALID_DIFFICULTIES.has(r.difficulty as MockTestDifficulty) ||
    !Array.isArray(r.questionIds) ||
    typeof r.currentIndex !== "number" ||
    typeof r.durationSeconds !== "number" ||
    typeof r.startedAtIso !== "string" ||
    typeof r.expiresAtMs !== "number" ||
    typeof r.submitted !== "boolean"
  ) {
    return null
  }

  const questionIds = r.questionIds.filter(
    (id): id is number => typeof id === "number"
  )
  if (questionIds.length === 0) return null

  const rawAnswers =
    typeof r.answers === "object" && r.answers !== null
      ? (r.answers as Record<string, unknown>)
      : {}
  const answers: Record<number, number> = {}
  for (const [k, v] of Object.entries(rawAnswers)) {
    const numKey = Number(k)
    if (!Number.isNaN(numKey) && typeof v === "number") {
      answers[numKey] = v
    }
  }

  const markedForReview = Array.isArray(r.markedForReview)
    ? r.markedForReview.filter((id): id is number => typeof id === "number")
    : []

  return {
    id: r.id,
    userId: r.userId,
    category: r.category as MockTestCategoryId,
    testName: r.testName,
    difficulty: r.difficulty as MockTestDifficulty,
    questionIds,
    answers,
    markedForReview,
    currentIndex: Math.max(0, Math.min(questionIds.length - 1, r.currentIndex)),
    durationSeconds: r.durationSeconds,
    startedAtIso: r.startedAtIso,
    expiresAtMs: r.expiresAtMs,
    submitted: r.submitted,
  }
}

export class LocalTestSessionRepository implements TestSessionRepository {
  async getActiveSession(userId: string): Promise<ActiveMockTestSession | null> {
    const result = versionedStorage.read<ActiveMockTestSession | null>(
      STORAGE_KEYS.MOCK_TEST_ACTIVE_SESSION,
      ACTIVE_SESSION_VERSION,
      validateActiveSession,
      null
    )
    if (!result.data || result.data.userId !== userId) return null
    return result.data
  }

  async saveActiveSession(
    session: ActiveMockTestSession
  ): Promise<ActiveMockTestSession> {
    const write = versionedStorage.write(
      STORAGE_KEYS.MOCK_TEST_ACTIVE_SESSION,
      ACTIVE_SESSION_VERSION,
      session
    )
    if (!write.ok) {
      throw new Error(write.error || "Unable to persist active mock test session.")
    }
    domainEvents.emit("mockTest:sessionChanged", { userId: session.userId })
    return session
  }

  async clearActiveSession(userId: string): Promise<void> {
    versionedStorage.remove(STORAGE_KEYS.MOCK_TEST_ACTIVE_SESSION)
    domainEvents.emit("mockTest:sessionChanged", { userId })
  }
}

export const testSessionRepository: TestSessionRepository =
  new LocalTestSessionRepository()
