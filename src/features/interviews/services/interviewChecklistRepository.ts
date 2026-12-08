import {
  INTERVIEW_CHECKLIST_ITEMS,
  type InterviewChecklistRecord,
} from "@/features/interviews/types/interview"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface InterviewChecklistRepository {
  getAllByUser(userId: string): Promise<InterviewChecklistRecord[]>
  getByApplication(
    applicationId: string,
    userId: string
  ): Promise<InterviewChecklistRecord | null>
  toggleItem(
    applicationId: string,
    itemKey: string,
    userId: string
  ): Promise<InterviewChecklistRecord>
}

const CHECKLIST_STORAGE_VERSION = 1

const VALID_ITEM_KEYS = new Set(INTERVIEW_CHECKLIST_ITEMS.map((item) => item.key))

function sanitizeChecklistRecord(raw: unknown): InterviewChecklistRecord | null {
  if (typeof raw !== "object" || raw === null) return null
  const r = raw as Record<string, unknown>
  if (
    typeof r.id !== "string" ||
    r.id.length === 0 ||
    typeof r.userId !== "string" ||
    r.userId.length === 0 ||
    typeof r.applicationId !== "string" ||
    r.applicationId.length === 0 ||
    !Array.isArray(r.completedKeys) ||
    typeof r.updatedAt !== "string"
  ) {
    return null
  }

  const completedKeys = Array.from(
    new Set(
      r.completedKeys.filter(
        (key): key is string => typeof key === "string" && VALID_ITEM_KEYS.has(key)
      )
    )
  )

  return {
    id: r.id,
    userId: r.userId,
    applicationId: r.applicationId,
    completedKeys,
    updatedAt: r.updatedAt,
  }
}

function validateChecklistsArray(raw: unknown): InterviewChecklistRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: InterviewChecklistRecord[] = []
  for (const entry of raw) {
    const clean = sanitizeChecklistRecord(entry)
    if (!clean) continue
    const composite = `${clean.userId}::${clean.applicationId}`
    if (seen.has(composite)) continue
    seen.add(composite)
    valid.push(clean)
  }
  return valid
}

export class LocalInterviewChecklistRepository implements InterviewChecklistRepository {
  private readAll(): InterviewChecklistRecord[] {
    return versionedStorage.read<InterviewChecklistRecord[]>(
      STORAGE_KEYS.INTERVIEW_CHECKLISTS,
      CHECKLIST_STORAGE_VERSION,
      validateChecklistsArray,
      []
    ).data
  }

  private writeAll(records: InterviewChecklistRecord[]): void {
    const result = versionedStorage.write(
      STORAGE_KEYS.INTERVIEW_CHECKLISTS,
      CHECKLIST_STORAGE_VERSION,
      records
    )
    if (!result.ok) {
      throw new Error(result.error || "Failed to persist interview checklist.")
    }
  }

  async getAllByUser(userId: string): Promise<InterviewChecklistRecord[]> {
    return this.readAll().filter((item) => item.userId === userId)
  }

  async getByApplication(
    applicationId: string,
    userId: string
  ): Promise<InterviewChecklistRecord | null> {
    return (
      this.readAll().find(
        (item) => item.userId === userId && item.applicationId === applicationId
      ) ?? null
    )
  }

  async toggleItem(
    applicationId: string,
    itemKey: string,
    userId: string
  ): Promise<InterviewChecklistRecord> {
    if (!VALID_ITEM_KEYS.has(itemKey)) {
      throw new Error(`Invalid interview checklist key: "${itemKey}"`)
    }

    const existingList = this.readAll()
    const existing = existingList.find(
      (item) => item.userId === userId && item.applicationId === applicationId
    )
    const now = new Date().toISOString()

    const currentKeys = existing?.completedKeys ?? []
    const nextKeys = currentKeys.includes(itemKey)
      ? currentKeys.filter((key) => key !== itemKey)
      : [...currentKeys, itemKey]

    const record: InterviewChecklistRecord = existing
      ? {
          ...existing,
          completedKeys: nextKeys,
          updatedAt: now,
        }
      : {
          id: createStableId("ichk"),
          userId,
          applicationId,
          completedKeys: nextKeys,
          updatedAt: now,
        }

    const nextList = existing
      ? existingList.map((item) => (item.id === record.id ? record : item))
      : [record, ...existingList]

    this.writeAll(nextList)
    domainEvents.emit("interviews:checklistChanged", { userId, applicationId })

    return record
  }
}

export const interviewChecklistRepository: InterviewChecklistRepository =
  new LocalInterviewChecklistRepository()
