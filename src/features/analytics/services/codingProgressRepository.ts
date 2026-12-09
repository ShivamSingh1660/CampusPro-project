import type {
  CodingActionType,
  CodingProblemRecord,
} from "@/features/analytics/types/analytics"
import type { Difficulty } from "@/lib/mock-problems"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface RecordCodingActionInput {
  userId: string
  problemId: number
  slug: string
  title: string
  difficulty: Difficulty
  topics: string[]
  action: CodingActionType
}

export interface CodingProgressRepository {
  getAllByUser(userId: string): Promise<CodingProblemRecord[]>
  recordAction(input: RecordCodingActionInput): Promise<CodingProblemRecord>
  setBookmarked(
    userId: string,
    problem: {
      problemId: number
      slug: string
      title: string
      difficulty: Difficulty
      topics: string[]
    },
    bookmarked: boolean
  ): Promise<CodingProblemRecord>
}

const CODING_STORAGE_VERSION = 1
const VALID_DIFFICULTIES: ReadonlySet<Difficulty> = new Set(["Easy", "Medium", "Hard"])
const VALID_ACTIONS: ReadonlySet<CodingActionType> = new Set([
  "solved",
  "unsolved",
  "run",
  "submitted",
])

function isValidCodingRecord(raw: unknown): raw is CodingProblemRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.problemId === "number" &&
    typeof r.slug === "string" &&
    typeof r.title === "string" &&
    typeof r.difficulty === "string" &&
    VALID_DIFFICULTIES.has(r.difficulty as Difficulty) &&
    Array.isArray(r.topics) &&
    typeof r.solved === "boolean" &&
    typeof r.attemptsCount === "number" &&
    typeof r.lastAction === "string" &&
    VALID_ACTIONS.has(r.lastAction as CodingActionType) &&
    typeof r.updatedAt === "string"
  )
}

function validateCodingArray(raw: unknown): CodingProblemRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: CodingProblemRecord[] = []
  for (const item of raw) {
    if (!isValidCodingRecord(item)) continue
    const key = `${item.userId}::${item.problemId}`
    if (seen.has(key)) continue
    seen.add(key)
    valid.push(item)
  }
  return valid
}

export class LocalCodingProgressRepository implements CodingProgressRepository {
  private readAll(): CodingProblemRecord[] {
    return versionedStorage.read<CodingProblemRecord[]>(
      STORAGE_KEYS.CODING_ACTIVITY,
      CODING_STORAGE_VERSION,
      validateCodingArray,
      []
    ).data
  }

  private writeAll(records: CodingProblemRecord[]): void {
    const result = versionedStorage.write(
      STORAGE_KEYS.CODING_ACTIVITY,
      CODING_STORAGE_VERSION,
      records
    )
    if (!result.ok) {
      throw new Error(result.error || "Unable to persist coding activity.")
    }
  }

  async getAllByUser(userId: string): Promise<CodingProblemRecord[]> {
    return this.readAll()
      .filter((item) => item.userId === userId)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  }

  async recordAction(input: RecordCodingActionInput): Promise<CodingProblemRecord> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) => item.userId === input.userId && item.problemId === input.problemId
    )
    const now = new Date().toISOString()

    const nextSolved =
      input.action === "solved"
        ? true
        : input.action === "unsolved"
        ? false
        : existing?.solved ?? false

    const nextAttempts =
      input.action === "run" || input.action === "submitted"
        ? (existing?.attemptsCount ?? 0) + 1
        : Math.max(existing?.attemptsCount ?? 0, nextSolved ? 1 : 0)

    const record: CodingProblemRecord = existing
      ? {
          ...existing,
          slug: input.slug,
          title: input.title,
          difficulty: input.difficulty,
          topics: input.topics,
          solved: nextSolved,
          attemptsCount: nextAttempts,
          lastAction: input.action,
          updatedAt: now,
        }
      : {
          id: createStableId("code"),
          userId: input.userId,
          problemId: input.problemId,
          slug: input.slug,
          title: input.title,
          difficulty: input.difficulty,
          topics: input.topics,
          solved: nextSolved,
          attemptsCount: nextAttempts,
          lastAction: input.action,
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    this.writeAll(nextList)
    domainEvents.emit("coding:changed", {
      userId: input.userId,
      problemId: input.problemId,
    })

    return record
  }

  async setBookmarked(
    userId: string,
    problem: {
      problemId: number
      slug: string
      title: string
      difficulty: Difficulty
      topics: string[]
    },
    bookmarked: boolean
  ): Promise<CodingProblemRecord> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) => item.userId === userId && item.problemId === problem.problemId
    )
    const now = new Date().toISOString()

    const record: CodingProblemRecord = existing
      ? {
          ...existing,
          slug: problem.slug,
          title: problem.title,
          difficulty: problem.difficulty,
          topics: problem.topics,
          bookmarked,
          bookmarkedAt: bookmarked ? existing.bookmarkedAt ?? now : undefined,
          updatedAt: now,
        }
      : {
          id: createStableId("code"),
          userId,
          problemId: problem.problemId,
          slug: problem.slug,
          title: problem.title,
          difficulty: problem.difficulty,
          topics: problem.topics,
          solved: false,
          attemptsCount: 0,
          lastAction: "unsolved",
          bookmarked,
          bookmarkedAt: bookmarked ? now : undefined,
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    this.writeAll(nextList)
    domainEvents.emit("coding:changed", {
      userId,
      problemId: problem.problemId,
    })

    return record
  }
}

export const codingProgressRepository: CodingProgressRepository =
  new LocalCodingProgressRepository()
