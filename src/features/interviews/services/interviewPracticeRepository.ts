import type {
  PracticeStatus,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface SavePracticeInput {
  userId: string
  questionId: string
  answer: string
  status: PracticeStatus
}

export interface InterviewPracticeRepository {
  getAllByUser(userId: string): Promise<QuestionPracticeRecord[]>
  upsert(input: SavePracticeInput): Promise<QuestionPracticeRecord>
  setBookmarked(
    userId: string,
    questionId: string,
    bookmarked: boolean
  ): Promise<QuestionPracticeRecord>
}

const PRACTICE_STORAGE_VERSION = 1

const VALID_PRACTICE_STATUSES: ReadonlySet<PracticeStatus> = new Set([
  "Not Started",
  "Practiced",
  "Needs Improvement",
])

function isValidPracticeRecord(raw: unknown): raw is QuestionPracticeRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.questionId === "string" &&
    r.questionId.length > 0 &&
    typeof r.answer === "string" &&
    typeof r.updatedAt === "string" &&
    typeof r.status === "string" &&
    VALID_PRACTICE_STATUSES.has(r.status as PracticeStatus)
  )
}

function validatePracticeArray(raw: unknown): QuestionPracticeRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: QuestionPracticeRecord[] = []
  for (const item of raw) {
    if (!isValidPracticeRecord(item)) continue
    const composite = `${item.userId}::${item.questionId}`
    if (seen.has(composite)) continue
    seen.add(composite)
    valid.push(item)
  }
  return valid
}

export class LocalInterviewPracticeRepository implements InterviewPracticeRepository {
  private readAll(): QuestionPracticeRecord[] {
    return versionedStorage.read<QuestionPracticeRecord[]>(
      STORAGE_KEYS.INTERVIEW_PRACTICE,
      PRACTICE_STORAGE_VERSION,
      validatePracticeArray,
      []
    ).data
  }

  private writeAll(records: QuestionPracticeRecord[]): void {
    const result = versionedStorage.write(
      STORAGE_KEYS.INTERVIEW_PRACTICE,
      PRACTICE_STORAGE_VERSION,
      records
    )
    if (!result.ok) {
      throw new Error(result.error || "Failed to persist interview practice record.")
    }
  }

  async getAllByUser(userId: string): Promise<QuestionPracticeRecord[]> {
    return this.readAll().filter((rec) => rec.userId === userId)
  }

  async upsert(input: SavePracticeInput): Promise<QuestionPracticeRecord> {
    const existingList = this.readAll()
    const now = new Date().toISOString()
    const existing = existingList.find(
      (rec) => rec.userId === input.userId && rec.questionId === input.questionId
    )

    const record: QuestionPracticeRecord = existing
      ? {
          ...existing,
          answer: input.answer,
          status: input.status,
          updatedAt: now,
        }
      : {
          id: createStableId("iprac"),
          userId: input.userId,
          questionId: input.questionId,
          answer: input.answer,
          status: input.status,
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    this.writeAll(nextList)
    domainEvents.emit("interviews:practiceChanged", {
      userId: input.userId,
      questionId: input.questionId,
    })

    return record
  }

  async setBookmarked(
    userId: string,
    questionId: string,
    bookmarked: boolean
  ): Promise<QuestionPracticeRecord> {
    const existingList = this.readAll()
    const now = new Date().toISOString()
    const existing = existingList.find(
      (rec) => rec.userId === userId && rec.questionId === questionId
    )

    const record: QuestionPracticeRecord = existing
      ? {
          ...existing,
          bookmarked,
          bookmarkedAt: bookmarked ? existing.bookmarkedAt ?? now : undefined,
          updatedAt: now,
        }
      : {
          id: createStableId("iprac"),
          userId,
          questionId,
          answer: "",
          status: "Not Started",
          bookmarked,
          bookmarkedAt: bookmarked ? now : undefined,
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    this.writeAll(nextList)
    domainEvents.emit("interviews:practiceChanged", {
      userId,
      questionId,
    })

    return record
  }
}

export const interviewPracticeRepository: InterviewPracticeRepository =
  new LocalInterviewPracticeRepository()
