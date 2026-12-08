import type { SavedJob } from "@/features/jobs/types/job"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface SavedJobRepository {
  getAllByUser(userId: string): Promise<SavedJob[]>
  isSaved(jobId: string, userId: string): Promise<boolean>
  save(jobId: string, userId: string): Promise<SavedJob>
  unsave(jobId: string, userId: string): Promise<void>
  toggle(jobId: string, userId: string): Promise<{ isSaved: boolean; savedJob: SavedJob | null }>
}

const SAVED_JOBS_VERSION = 1

function isValidSavedJob(raw: unknown): raw is SavedJob {
  if (typeof raw !== "object" || raw === null) return false
  const record = raw as Record<string, unknown>
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.userId === "string" &&
    record.userId.length > 0 &&
    typeof record.jobId === "string" &&
    record.jobId.length > 0 &&
    typeof record.savedAt === "string"
  )
}

function validateSavedJobs(raw: unknown): SavedJob[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: SavedJob[] = []
  for (const item of raw) {
    if (!isValidSavedJob(item)) continue
    const composite = `${item.userId}::${item.jobId}`
    if (seen.has(composite)) continue
    seen.add(composite)
    valid.push(item)
  }
  return valid
}

export class LocalSavedJobRepository implements SavedJobRepository {
  private readAll(): SavedJob[] {
    return versionedStorage.read<SavedJob[]>(
      STORAGE_KEYS.SAVED_JOBS,
      SAVED_JOBS_VERSION,
      validateSavedJobs,
      []
    ).data
  }

  private writeAll(items: SavedJob[]): void {
    const result = versionedStorage.write(STORAGE_KEYS.SAVED_JOBS, SAVED_JOBS_VERSION, items)
    if (!result.ok) {
      throw new Error(result.error || "Unable to persist saved job.")
    }
  }

  async getAllByUser(userId: string): Promise<SavedJob[]> {
    return this.readAll()
      .filter((item) => item.userId === userId)
      .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))
  }

  async isSaved(jobId: string, userId: string): Promise<boolean> {
    return this.readAll().some((item) => item.userId === userId && item.jobId === jobId)
  }

  async save(jobId: string, userId: string): Promise<SavedJob> {
    const existingList = this.readAll()
    const existing = existingList.find(
      (item) => item.userId === userId && item.jobId === jobId
    )
    if (existing) return existing

    const created: SavedJob = {
      id: createStableId("saved"),
      userId,
      jobId,
      savedAt: new Date().toISOString(),
    }

    this.writeAll([created, ...existingList])
    domainEvents.emit("savedJobs:changed", { userId, jobId, isSaved: true })
    return created
  }

  async unsave(jobId: string, userId: string): Promise<void> {
    const existingList = this.readAll()
    const nextList = existingList.filter(
      (item) => !(item.userId === userId && item.jobId === jobId)
    )
    if (nextList.length === existingList.length) return

    this.writeAll(nextList)
    domainEvents.emit("savedJobs:changed", { userId, jobId, isSaved: false })
  }

  async toggle(
    jobId: string,
    userId: string
  ): Promise<{ isSaved: boolean; savedJob: SavedJob | null }> {
    const alreadySaved = await this.isSaved(jobId, userId)
    if (alreadySaved) {
      await this.unsave(jobId, userId)
      return { isSaved: false, savedJob: null }
    }
    const savedJob = await this.save(jobId, userId)
    return { isSaved: true, savedJob }
  }
}

export const savedJobRepository: SavedJobRepository = new LocalSavedJobRepository()
