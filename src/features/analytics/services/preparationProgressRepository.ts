import type {
  PreparationProgressRecord,
  PreparationTopicStatus,
} from "@/features/analytics/types/analytics"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface PreparationProgressRepository {
  getAllByUser(userId: string): Promise<PreparationProgressRecord[]>
  upsertTopicProgress(input: {
    userId: string
    subjectId: string
    subjectName: string
    topicName: string
    status: PreparationTopicStatus
    progressPercent: number
  }): Promise<PreparationProgressRecord>
}

const PREP_STORAGE_VERSION = 1

const VALID_STATUSES: ReadonlySet<PreparationTopicStatus> = new Set([
  "not_started",
  "in_progress",
  "completed",
])

function isValidPrepRecord(raw: unknown): raw is PreparationProgressRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.subjectId === "string" &&
    typeof r.subjectName === "string" &&
    typeof r.topicName === "string" &&
    typeof r.status === "string" &&
    VALID_STATUSES.has(r.status as PreparationTopicStatus) &&
    typeof r.progressPercent === "number" &&
    typeof r.updatedAt === "string"
  )
}

function validatePrepRecords(raw: unknown): PreparationProgressRecord[] | null {
  if (!Array.isArray(raw)) return null
  return raw.filter(isValidPrepRecord)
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

  async upsertTopicProgress(input: {
    userId: string
    subjectId: string
    subjectName: string
    topicName: string
    status: PreparationTopicStatus
    progressPercent: number
  }): Promise<PreparationProgressRecord> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) =>
        item.userId === input.userId &&
        item.subjectId === input.subjectId &&
        item.topicName === input.topicName
    )
    const now = new Date().toISOString()

    const record: PreparationProgressRecord = existing
      ? {
          ...existing,
          status: input.status,
          progressPercent: Math.max(0, Math.min(100, input.progressPercent)),
          updatedAt: now,
        }
      : {
          id: createStableId("prep"),
          userId: input.userId,
          subjectId: input.subjectId,
          subjectName: input.subjectName,
          topicName: input.topicName,
          status: input.status,
          progressPercent: Math.max(0, Math.min(100, input.progressPercent)),
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    versionedStorage.write(
      STORAGE_KEYS.PREPARATION_PROGRESS,
      PREP_STORAGE_VERSION,
      nextList
    )
    domainEvents.emit("preparation:changed", { userId: input.userId })

    return record
  }
}

export const preparationProgressRepository: PreparationProgressRepository =
  new LocalPreparationProgressRepository()
