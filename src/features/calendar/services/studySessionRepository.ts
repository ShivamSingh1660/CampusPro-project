import type {
  CreateStudySessionInput,
  EventPriority,
  StudySessionRecord,
  StudySessionStatus,
  UpdateStudySessionInput,
} from "@/features/calendar/types/calendar"
import { isValidDateKey, isValidTime24 } from "@/features/calendar/utils/dateUtils"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface StudySessionRepository {
  getAllByUser(userId: string): Promise<StudySessionRecord[]>
  create(
    input: CreateStudySessionInput,
    userId: string
  ): Promise<StudySessionRecord>
  update(
    sessionId: string,
    patch: UpdateStudySessionInput,
    userId: string
  ): Promise<StudySessionRecord | null>
  delete(sessionId: string, userId: string): Promise<boolean>
}

const STUDY_SESSIONS_VERSION = 1
const VALID_PRIORITIES: ReadonlySet<EventPriority> = new Set([
  "Low",
  "Medium",
  "High",
])
const VALID_STATUSES: ReadonlySet<StudySessionStatus> = new Set([
  "Planned",
  "Completed",
  "Skipped",
])

function isValidStudySession(raw: unknown): raw is StudySessionRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.title === "string" &&
    typeof r.subjectLabel === "string" &&
    typeof r.date === "string" &&
    isValidDateKey(r.date) &&
    typeof r.startTime === "string" &&
    isValidTime24(r.startTime) &&
    typeof r.endTime === "string" &&
    isValidTime24(r.endTime) &&
    typeof r.description === "string" &&
    typeof r.priority === "string" &&
    VALID_PRIORITIES.has(r.priority as EventPriority) &&
    typeof r.status === "string" &&
    VALID_STATUSES.has(r.status as StudySessionStatus) &&
    typeof r.createdAt === "string" &&
    typeof r.updatedAt === "string"
  )
}

function validateStudySessions(raw: unknown): StudySessionRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: StudySessionRecord[] = []
  for (const item of raw) {
    if (!isValidStudySession(item)) continue
    if (seen.has(item.id)) continue
    seen.add(item.id)
    valid.push(item)
  }
  return valid
}

export class LocalStudySessionRepository implements StudySessionRepository {
  private readAll(): StudySessionRecord[] {
    return versionedStorage.read<StudySessionRecord[]>(
      STORAGE_KEYS.STUDY_SESSIONS,
      STUDY_SESSIONS_VERSION,
      validateStudySessions,
      []
    ).data
  }

  private writeAll(records: StudySessionRecord[]): void {
    const res = versionedStorage.write(
      STORAGE_KEYS.STUDY_SESSIONS,
      STUDY_SESSIONS_VERSION,
      records
    )
    if (!res.ok) {
      throw new Error(res.error || "Failed to persist study session.")
    }
  }

  async getAllByUser(userId: string): Promise<StudySessionRecord[]> {
    return this.readAll().filter((rec) => rec.userId === userId)
  }

  async create(
    input: CreateStudySessionInput,
    userId: string
  ): Promise<StudySessionRecord> {
    if (!input.title.trim()) throw new Error("Study session title is required.")
    if (!isValidDateKey(input.date)) throw new Error("Valid session date is required.")
    if (!isValidTime24(input.startTime) || !isValidTime24(input.endTime)) {
      throw new Error("Valid start and end times are required.")
    }

    const now = new Date().toISOString()
    const record: StudySessionRecord = {
      id: createStableId("study"),
      userId,
      title: input.title.trim(),
      subjectId: input.subjectId || undefined,
      topicId: input.topicId || undefined,
      subjectLabel: input.subjectLabel.trim() || "General Study",
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      description: input.description.trim(),
      priority: input.priority,
      status: input.status ?? "Planned",
      createdAt: now,
      updatedAt: now,
    }

    const all = this.readAll()
    this.writeAll([record, ...all])
    domainEvents.emit("studySessions:changed", {
      userId,
      sessionId: record.id,
    })
    return record
  }

  async update(
    sessionId: string,
    patch: UpdateStudySessionInput,
    userId: string
  ): Promise<StudySessionRecord | null> {
    const all = this.readAll()
    const existing = all.find((r) => r.id === sessionId && r.userId === userId)
    if (!existing) return null

    const nextDate = patch.date ?? existing.date
    const nextStart = patch.startTime ?? existing.startTime
    const nextEnd = patch.endTime ?? existing.endTime

    if (!isValidDateKey(nextDate)) throw new Error("Invalid session date.")
    if (!isValidTime24(nextStart) || !isValidTime24(nextEnd)) {
      throw new Error("Invalid session time.")
    }

    const nextTitle =
      patch.title !== undefined ? patch.title.trim() : existing.title
    if (!nextTitle) throw new Error("Study session title cannot be empty.")

    const updated: StudySessionRecord = {
      ...existing,
      ...patch,
      title: nextTitle,
      subjectLabel:
        patch.subjectLabel !== undefined
          ? patch.subjectLabel.trim() || "General Study"
          : existing.subjectLabel,
      description:
        patch.description !== undefined
          ? patch.description.trim()
          : existing.description,
      date: nextDate,
      startTime: nextStart,
      endTime: nextEnd,
      updatedAt: new Date().toISOString(),
    }

    this.writeAll(all.map((r) => (r.id === sessionId ? updated : r)))
    domainEvents.emit("studySessions:changed", {
      userId,
      sessionId: updated.id,
    })
    return updated
  }

  async delete(sessionId: string, userId: string): Promise<boolean> {
    const all = this.readAll()
    const exists = all.some((r) => r.id === sessionId && r.userId === userId)
    if (!exists) return false

    this.writeAll(all.filter((r) => !(r.id === sessionId && r.userId === userId)))
    domainEvents.emit("studySessions:changed", {
      userId,
      sessionId,
    })
    return true
  }
}

export const studySessionRepository: StudySessionRepository =
  new LocalStudySessionRepository()
