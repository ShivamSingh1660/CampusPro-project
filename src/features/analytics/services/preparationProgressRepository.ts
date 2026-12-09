import type {
  PreparationProgressRecord,
  PreparationTopicStatus,
} from "@/features/analytics/types/analytics"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface UpsertPreparationTopicInput {
  userId: string
  subjectId: string
  subjectName: string
  topicId?: string
  topicName: string
  status: PreparationTopicStatus
  progressPercent: number
  markedForRevision?: boolean
  bookmarked?: boolean
  notes?: string
  revisionNotes?: string
}

export interface PreparationProgressRepository {
  getAllByUser(userId: string): Promise<PreparationProgressRecord[]>
  upsertTopicProgress(
    input: UpsertPreparationTopicInput
  ): Promise<PreparationProgressRecord>
  setTopicBookmarked(input: {
    userId: string
    subjectId: string
    subjectName: string
    topicId: string
    topicName: string
    bookmarked: boolean
  }): Promise<PreparationProgressRecord>
}

const PREP_STORAGE_VERSION = 1

const VALID_STATUSES: ReadonlySet<PreparationTopicStatus> = new Set([
  "not_started",
  "in_progress",
  "completed",
])

function sanitizePrepRecord(raw: unknown): PreparationProgressRecord | null {
  if (typeof raw !== "object" || raw === null) return null
  const r = raw as Record<string, unknown>
  if (
    typeof r.id !== "string" ||
    r.id.length === 0 ||
    typeof r.userId !== "string" ||
    r.userId.length === 0 ||
    typeof r.subjectId !== "string" ||
    typeof r.subjectName !== "string" ||
    typeof r.topicName !== "string" ||
    typeof r.status !== "string" ||
    !VALID_STATUSES.has(r.status as PreparationTopicStatus) ||
    typeof r.progressPercent !== "number" ||
    typeof r.updatedAt !== "string"
  ) {
    return null
  }

  return {
    id: r.id,
    userId: r.userId,
    subjectId: r.subjectId,
    subjectName: r.subjectName,
    topicName: r.topicName,
    ...(typeof r.topicId === "string" && r.topicId ? { topicId: r.topicId } : {}),
    status: r.status as PreparationTopicStatus,
    progressPercent: Math.max(0, Math.min(100, r.progressPercent)),
    ...(typeof r.markedForRevision === "boolean"
      ? { markedForRevision: r.markedForRevision }
      : {}),
    ...(typeof r.bookmarked === "boolean" ? { bookmarked: r.bookmarked } : {}),
    ...(typeof r.bookmarkedAt === "string"
      ? { bookmarkedAt: r.bookmarkedAt }
      : {}),
    ...(typeof r.notes === "string" ? { notes: r.notes } : {}),
    ...(typeof r.revisionNotes === "string" ? { revisionNotes: r.revisionNotes } : {}),
    ...(typeof r.lastStudiedAt === "string" ? { lastStudiedAt: r.lastStudiedAt } : {}),
    ...(typeof r.lastCompletedAt === "string"
      ? { lastCompletedAt: r.lastCompletedAt }
      : {}),
    updatedAt: r.updatedAt,
  }
}

function validatePrepRecords(raw: unknown): PreparationProgressRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: PreparationProgressRecord[] = []
  for (const item of raw) {
    const clean = sanitizePrepRecord(item)
    if (!clean) continue
    const key = `${clean.userId}::${clean.subjectId}::${clean.topicId ?? clean.topicName}`
    if (seen.has(key)) continue
    seen.add(key)
    valid.push(clean)
  }
  return valid
}

export class LocalPreparationProgressRepository
  implements PreparationProgressRepository
{
  private readAll(): PreparationProgressRecord[] {
    return versionedStorage.read<PreparationProgressRecord[]>(
      STORAGE_KEYS.PREPARATION_PROGRESS,
      PREP_STORAGE_VERSION,
      validatePrepRecords,
      []
    ).data
  }

  async getAllByUser(userId: string): Promise<PreparationProgressRecord[]> {
    return this.readAll()
      .filter((item) => item.userId === userId)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  }

  async upsertTopicProgress(
    input: UpsertPreparationTopicInput
  ): Promise<PreparationProgressRecord> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) =>
        item.userId === input.userId &&
        item.subjectId === input.subjectId &&
        ((input.topicId && item.topicId === input.topicId) ||
          item.topicName === input.topicName)
    )
    const now = new Date().toISOString()

    const clampedProgress =
      input.status === "completed"
        ? 100
        : input.status === "not_started"
        ? 0
        : Math.max(1, Math.min(99, Math.round(input.progressPercent)))

    const lastCompletedAt =
      input.status === "completed"
        ? existing?.status === "completed" && existing.lastCompletedAt
          ? existing.lastCompletedAt
          : now
        : existing?.lastCompletedAt

    const record: PreparationProgressRecord = existing
      ? {
          ...existing,
          subjectName: input.subjectName,
          topicId: input.topicId ?? existing.topicId,
          topicName: input.topicName,
          status: input.status,
          progressPercent: clampedProgress,
          markedForRevision:
            input.markedForRevision !== undefined
              ? input.markedForRevision
              : existing.markedForRevision,
          bookmarked:
            input.bookmarked !== undefined
              ? input.bookmarked
              : existing.bookmarked,
          bookmarkedAt:
            input.bookmarked !== undefined
              ? input.bookmarked
                ? existing.bookmarkedAt ?? now
                : undefined
              : existing.bookmarkedAt,
          notes: input.notes !== undefined ? input.notes : existing.notes,
          revisionNotes:
            input.revisionNotes !== undefined
              ? input.revisionNotes
              : existing.revisionNotes,
          lastStudiedAt: now,
          ...(lastCompletedAt ? { lastCompletedAt } : {}),
          updatedAt: now,
        }
      : {
          id: createStableId("prep"),
          userId: input.userId,
          subjectId: input.subjectId,
          subjectName: input.subjectName,
          ...(input.topicId ? { topicId: input.topicId } : {}),
          topicName: input.topicName,
          status: input.status,
          progressPercent: clampedProgress,
          markedForRevision: input.markedForRevision ?? false,
          bookmarked: input.bookmarked ?? false,
          ...(input.bookmarked ? { bookmarkedAt: now } : {}),
          notes: input.notes ?? "",
          revisionNotes: input.revisionNotes ?? "",
          lastStudiedAt: now,
          ...(lastCompletedAt ? { lastCompletedAt } : {}),
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    const result = versionedStorage.write(
      STORAGE_KEYS.PREPARATION_PROGRESS,
      PREP_STORAGE_VERSION,
      nextList
    )
    if (!result.ok) {
      throw new Error(result.error || "Unable to save preparation topic progress.")
    }

    domainEvents.emit("preparation:changed", { userId: input.userId })

    return record
  }

  async setTopicBookmarked(input: {
    userId: string
    subjectId: string
    subjectName: string
    topicId: string
    topicName: string
    bookmarked: boolean
  }): Promise<PreparationProgressRecord> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) =>
        item.userId === input.userId &&
        item.subjectId === input.subjectId &&
        (item.topicId === input.topicId || item.topicName === input.topicName)
    )
    const now = new Date().toISOString()

    const record: PreparationProgressRecord = existing
      ? {
          ...existing,
          subjectName: input.subjectName,
          topicId: input.topicId,
          topicName: input.topicName,
          bookmarked: input.bookmarked,
          bookmarkedAt: input.bookmarked ? existing.bookmarkedAt ?? now : undefined,
          updatedAt: now,
        }
      : {
          id: createStableId("prep"),
          userId: input.userId,
          subjectId: input.subjectId,
          subjectName: input.subjectName,
          topicId: input.topicId,
          topicName: input.topicName,
          status: "not_started",
          progressPercent: 0,
          markedForRevision: false,
          bookmarked: input.bookmarked,
          ...(input.bookmarked ? { bookmarkedAt: now } : {}),
          notes: "",
          revisionNotes: "",
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    const result = versionedStorage.write(
      STORAGE_KEYS.PREPARATION_PROGRESS,
      PREP_STORAGE_VERSION,
      nextList
    )
    if (!result.ok) {
      throw new Error(result.error || "Unable to persist topic bookmark.")
    }

    domainEvents.emit("preparation:changed", { userId: input.userId })
    return record
  }
}

export const preparationProgressRepository: PreparationProgressRepository =
  new LocalPreparationProgressRepository()
