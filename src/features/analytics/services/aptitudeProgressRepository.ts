import type { AptitudeSessionRecord } from "@/features/analytics/types/analytics"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export type CreateAptitudeSessionInput = Omit<AptitudeSessionRecord, "id">

export interface AptitudeProgressRepository {
  getAllByUser(userId: string): Promise<AptitudeSessionRecord[]>
  getById(sessionId: string, userId: string): Promise<AptitudeSessionRecord | null>
  recordSession(input: CreateAptitudeSessionInput): Promise<AptitudeSessionRecord>
}

const APTITUDE_STORAGE_VERSION = 1

function isValidAptitudeSession(raw: unknown): raw is AptitudeSessionRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.category === "string" &&
    typeof r.mode === "string" &&
    typeof r.totalQuestions === "number" &&
    typeof r.attempted === "number" &&
    typeof r.correct === "number" &&
    typeof r.incorrect === "number" &&
    typeof r.unanswered === "number" &&
    typeof r.accuracy === "number" &&
    typeof r.timeSpentSeconds === "number" &&
    Array.isArray(r.topicBreakdown) &&
    typeof r.completedAt === "string"
  )
}

function validateAptitudeSessions(raw: unknown): AptitudeSessionRecord[] | null {
  if (!Array.isArray(raw)) return null
  return raw.filter(isValidAptitudeSession)
}

export class LocalAptitudeProgressRepository implements AptitudeProgressRepository {
  private readAll(): AptitudeSessionRecord[] {
    return versionedStorage.read<AptitudeSessionRecord[]>(
      STORAGE_KEYS.APTITUDE_SESSIONS,
      APTITUDE_STORAGE_VERSION,
      validateAptitudeSessions,
      []
    ).data
  }

  private writeAll(records: AptitudeSessionRecord[]): void {
    const result = versionedStorage.write(
      STORAGE_KEYS.APTITUDE_SESSIONS,
      APTITUDE_STORAGE_VERSION,
      records
    )
    if (!result.ok) {
      throw new Error(result.error || "Unable to persist test session.")
    }
  }

  async getAllByUser(userId: string): Promise<AptitudeSessionRecord[]> {
    return this.readAll()
      .filter((session) => session.userId === userId)
      .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
  }

  async getById(
    sessionId: string,
    userId: string
  ): Promise<AptitudeSessionRecord | null> {
    return (
      this.readAll().find(
        (session) => session.id === sessionId && session.userId === userId
      ) ?? null
    )
  }

  async recordSession(
    input: CreateAptitudeSessionInput
  ): Promise<AptitudeSessionRecord> {
    const existingList = this.readAll()
    const created: AptitudeSessionRecord = {
      ...input,
      id: createStableId(input.sessionKind === "mock_test" ? "mock" : "apt"),
    }

    this.writeAll([created, ...existingList])

    if (created.sessionKind === "mock_test") {
      domainEvents.emit("mockTest:submitted", {
        userId: created.userId,
        sessionId: created.id,
      })
    } else {
      domainEvents.emit("aptitude:changed", {
        userId: created.userId,
        sessionId: created.id,
      })
    }

    return created
  }
}

export const aptitudeProgressRepository: AptitudeProgressRepository =
  new LocalAptitudeProgressRepository()
