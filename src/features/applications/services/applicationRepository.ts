import type {
  Application,
  ApplicationStatus,
  ApplyToJobResult,
  CreateApplicationInput,
  InterviewDetails,
  InterviewType,
  UpdateApplicationInput,
} from "@/features/applications/types/application"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface ApplicationRepository {
  getAllByUser(userId: string): Promise<Application[]>
  getByJobAndUser(jobId: string, userId: string): Promise<Application | null>
  create(input: CreateApplicationInput): Promise<ApplyToJobResult>
  updateStatus(
    applicationId: string,
    userId: string,
    status: ApplicationStatus,
    notes?: string
  ): Promise<Application | null>
  update(
    applicationId: string,
    userId: string,
    patch: UpdateApplicationInput
  ): Promise<Application | null>
  delete(applicationId: string, userId: string): Promise<boolean>
}

const APPLICATIONS_STORAGE_VERSION = 1

const VALID_STATUSES: ReadonlySet<ApplicationStatus> = new Set([
  "Applied",
  "Under Review",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
])

const VALID_INTERVIEW_TYPES: ReadonlySet<InterviewType> = new Set([
  "Technical",
  "HR",
  "Behavioral",
  "System Design",
  "Managerial",
  "Assignment",
])

function sanitizeInterviewDetails(raw: unknown): InterviewDetails | undefined {
  if (typeof raw !== "object" || raw === null) return undefined
  const r = raw as Record<string, unknown>

  const sanitized: InterviewDetails = {}
  if (typeof r.scheduledAt === "string" && r.scheduledAt.trim()) {
    sanitized.scheduledAt = r.scheduledAt
  }
  if (typeof r.round === "string" && r.round.trim()) {
    sanitized.round = r.round
  }
  if (
    typeof r.interviewType === "string" &&
    VALID_INTERVIEW_TYPES.has(r.interviewType as InterviewType)
  ) {
    sanitized.interviewType = r.interviewType as InterviewType
  }
  if (typeof r.prepNotes === "string" && r.prepNotes.trim()) {
    sanitized.prepNotes = r.prepNotes
  }

  return Object.keys(sanitized).length > 0 ? sanitized : undefined
}

function sanitizeApplication(item: unknown): Application | null {
  if (typeof item !== "object" || item === null) return null
  const record = item as Record<string, unknown>
  if (
    typeof record.id !== "string" ||
    record.id.length === 0 ||
    typeof record.userId !== "string" ||
    record.userId.length === 0 ||
    typeof record.jobId !== "string" ||
    record.jobId.length === 0 ||
    typeof record.appliedAt !== "string" ||
    typeof record.lastUpdatedAt !== "string" ||
    typeof record.notes !== "string" ||
    typeof record.status !== "string" ||
    !VALID_STATUSES.has(record.status as ApplicationStatus)
  ) {
    return null
  }

  const interviewDetails = sanitizeInterviewDetails(record.interviewDetails)

  return {
    id: record.id,
    userId: record.userId,
    jobId: record.jobId,
    appliedAt: record.appliedAt,
    status: record.status as ApplicationStatus,
    notes: record.notes,
    lastUpdatedAt: record.lastUpdatedAt,
    ...(interviewDetails ? { interviewDetails } : {}),
  }
}

function validateApplicationsArray(raw: unknown): Application[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: Application[] = []
  for (const entry of raw) {
    const sanitized = sanitizeApplication(entry)
    if (!sanitized) continue
    const compositeKey = `${sanitized.userId}::${sanitized.jobId}`
    if (seen.has(compositeKey)) continue
    seen.add(compositeKey)
    valid.push(sanitized)
  }
  return valid
}

export class LocalApplicationRepository implements ApplicationRepository {
  private readAll(): Application[] {
    const result = versionedStorage.read<Application[]>(
      STORAGE_KEYS.APPLICATIONS,
      APPLICATIONS_STORAGE_VERSION,
      validateApplicationsArray,
      []
    )
    return result.data
  }

  private writeAll(records: Application[]): void {
    const result = versionedStorage.write(
      STORAGE_KEYS.APPLICATIONS,
      APPLICATIONS_STORAGE_VERSION,
      records
    )
    if (!result.ok) {
      throw new Error(result.error || "Unable to persist application record.")
    }
  }

  async getAllByUser(userId: string): Promise<Application[]> {
    return this.readAll()
      .filter((app) => app.userId === userId)
      .sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt))
  }

  async getByJobAndUser(jobId: string, userId: string): Promise<Application | null> {
    const existing = this.readAll().find(
      (app) => app.userId === userId && app.jobId === jobId
    )
    return existing ?? null
  }

  async create(input: CreateApplicationInput): Promise<ApplyToJobResult> {
    const existingList = this.readAll()
    const duplicate = existingList.find(
      (app) => app.userId === input.userId && app.jobId === input.jobId
    )

    if (duplicate) {
      return {
        created: false,
        duplicate: true,
        application: duplicate,
        message: "You have already applied to this opportunity.",
      }
    }

    const now = new Date().toISOString()
    const initialStatus =
      input.status && VALID_STATUSES.has(input.status) ? input.status : "Applied"
    const sanitizedInterview = sanitizeInterviewDetails(input.interviewDetails)

    const newApplication: Application = {
      id: createStableId("app"),
      userId: input.userId,
      jobId: input.jobId,
      appliedAt: now,
      status: initialStatus,
      notes: input.notes?.trim() ?? "",
      lastUpdatedAt: now,
      ...(sanitizedInterview ? { interviewDetails: sanitizedInterview } : {}),
    }

    this.writeAll([newApplication, ...existingList])
    domainEvents.emit("applications:changed", {
      userId: newApplication.userId,
      jobId: newApplication.jobId,
      applicationId: newApplication.id,
    })

    return {
      created: true,
      duplicate: false,
      application: newApplication,
      message: "Application recorded locally (demo mode — not submitted to an external company).",
    }
  }

  async updateStatus(
    applicationId: string,
    userId: string,
    status: ApplicationStatus,
    notes?: string
  ): Promise<Application | null> {
    return this.update(applicationId, userId, { status, notes })
  }

  async update(
    applicationId: string,
    userId: string,
    patch: UpdateApplicationInput
  ): Promise<Application | null> {
    const existingList = this.readAll()
    let updatedRecord: Application | null = null

    const nextList = existingList.map((app) => {
      if (app.id !== applicationId || app.userId !== userId) return app

      const nextStatus =
        patch.status && VALID_STATUSES.has(patch.status) ? patch.status : app.status
      const nextNotes = patch.notes !== undefined ? patch.notes : app.notes
      const nextInterviewDetails =
        patch.interviewDetails !== undefined
          ? sanitizeInterviewDetails(patch.interviewDetails)
          : app.interviewDetails

      updatedRecord = {
        ...app,
        status: nextStatus,
        notes: nextNotes,
        lastUpdatedAt: new Date().toISOString(),
        ...(nextInterviewDetails ? { interviewDetails: nextInterviewDetails } : {}),
      }

      if (!nextInterviewDetails && "interviewDetails" in updatedRecord) {
        delete updatedRecord.interviewDetails
      }

      return updatedRecord
    })

    if (!updatedRecord) return null
    const confirmed: Application = updatedRecord

    this.writeAll(nextList)
    domainEvents.emit("applications:changed", {
      userId: confirmed.userId,
      jobId: confirmed.jobId,
      applicationId: confirmed.id,
    })

    return confirmed
  }

  async delete(applicationId: string, userId: string): Promise<boolean> {
    const existingList = this.readAll()
    const target = existingList.find(
      (app) => app.id === applicationId && app.userId === userId
    )
    if (!target) return false

    const nextList = existingList.filter(
      (app) => !(app.id === applicationId && app.userId === userId)
    )
    this.writeAll(nextList)

    domainEvents.emit("applications:changed", {
      userId: target.userId,
      jobId: target.jobId,
      applicationId: target.id,
    })

    return true
  }
}

export const applicationRepository: ApplicationRepository = new LocalApplicationRepository()
