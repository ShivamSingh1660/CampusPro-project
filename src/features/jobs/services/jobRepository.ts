import { MOCK_JOBS } from "@/features/jobs/data/mockJobs"
import type { Job } from "@/features/jobs/types/job"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"

export interface JobRepository {
  getAll(): Promise<Job[]>
  getActive(): Promise<Job[]>
  getById(jobId: string): Promise<Job | null>
}

const JOBS_STORAGE_VERSION = 1

function isValidJob(raw: unknown): raw is Job {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.title === "string" &&
    typeof r.companyId === "string" &&
    typeof r.companyName === "string" &&
    typeof r.description === "string" &&
    Array.isArray(r.responsibilities) &&
    Array.isArray(r.requirements) &&
    Array.isArray(r.skills) &&
    typeof r.location === "string" &&
    typeof r.workMode === "string" &&
    typeof r.employmentType === "string" &&
    typeof r.experience === "string" &&
    typeof r.salaryMin === "number" &&
    typeof r.salaryMax === "number" &&
    typeof r.currency === "string" &&
    typeof r.postedAt === "string" &&
    typeof r.deadline === "string" &&
    typeof r.isActive === "boolean"
  )
}

function validateJobsArray(raw: unknown): Job[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  const valid = raw.filter(isValidJob)
  return valid.length > 0 ? valid : null
}

export class LocalJobRepository implements JobRepository {
  private ensureCatalog(): Job[] {
    const readResult = versionedStorage.read<Job[]>(
      STORAGE_KEYS.JOBS_CATALOG,
      JOBS_STORAGE_VERSION,
      validateJobsArray,
      MOCK_JOBS
    )

    if (readResult.recoveredFromCorruption || readResult.data.length === 0) {
      versionedStorage.write(STORAGE_KEYS.JOBS_CATALOG, JOBS_STORAGE_VERSION, MOCK_JOBS)
      return MOCK_JOBS
    }

    // Merge any new mock jobs added in code updates while keeping stable IDs
    const storedIds = new Set(readResult.data.map((j) => j.id))
    const missingFromStorage = MOCK_JOBS.filter((j) => !storedIds.has(j.id))
    if (missingFromStorage.length > 0) {
      const merged = [...readResult.data, ...missingFromStorage]
      versionedStorage.write(STORAGE_KEYS.JOBS_CATALOG, JOBS_STORAGE_VERSION, merged)
      return merged
    }

    return readResult.data
  }

  async getAll(): Promise<Job[]> {
    return this.ensureCatalog()
  }

  async getActive(): Promise<Job[]> {
    return this.ensureCatalog().filter((job) => job.isActive)
  }

  async getById(jobId: string): Promise<Job | null> {
    const job = this.ensureCatalog().find((item) => item.id === jobId)
    return job ?? null
  }
}

export const jobRepository: JobRepository = new LocalJobRepository()
