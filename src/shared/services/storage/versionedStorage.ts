/**
 * Versioned storage abstraction for CampusPro client-side persistence.
 * Keeps UI and domain services decoupled from window.localStorage so an
 * API-backed storage or repository implementation can replace it later.
 */

export const STORAGE_KEYS = {
  JOBS_CATALOG: "campuspro:jobs_catalog:v1",
  APPLICATIONS: "campuspro:applications:v1",
  SAVED_JOBS: "campuspro:saved_jobs:v1",
  RECENTLY_VIEWED_JOBS: "campuspro:recently_viewed_jobs:v1",
  USER_PROFILE_CONTEXT: "campuspro:user_profile_context:v1",
  INTERVIEW_PRACTICE: "campuspro:interview_practice:v1",
  INTERVIEW_CHECKLISTS: "campuspro:interview_checklists:v1",
  CODING_ACTIVITY: "campuspro:coding_activity:v1",
  APTITUDE_SESSIONS: "campuspro:aptitude_sessions:v1",
  PREPARATION_PROGRESS: "campuspro:preparation_progress:v1",
  MOCK_TEST_ACTIVE_SESSION: "campuspro:mock_test_active_session:v1",
  // Dedicated versioned workspace for structured Self Introduction Builder & Communication Exercises
  COMMUNICATION_WORKSPACE: "campuspro:communication_workspace:v1",
  // User-specific company bookmarks, personal notes, status, and checklists (separate from shared Jobs catalog)
  COMPANY_PREP: "campuspro:company_prep:v1",
  STUDY_SESSIONS: "campuspro:study_sessions:v1",
  CALENDAR_REMINDERS: "campuspro:calendar_reminders:v1",
  USER_SETTINGS: "campuspro:user_settings:v1",
} as const

export interface VersionedEnvelope<T> {
  version: number
  updatedAt: string
  data: T
}

export interface StorageReadResult<T> {
  data: T
  recoveredFromCorruption: boolean
  error?: string
}

export interface StorageWriteResult {
  ok: boolean
  error?: string
}

export type Validator<T> = (raw: unknown) => T | null

export interface VersionedStorageAdapter {
  read<T>(key: string, version: number, validate: Validator<T>, fallback: T): StorageReadResult<T>
  write<T>(key: string, version: number, data: T): StorageWriteResult
  remove(key: string): void
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function isEnvelope(value: unknown): value is VersionedEnvelope<unknown> {
  if (typeof value !== "object" || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.version === "number" && "data" in record
}

export class LocalVersionedStorageAdapter implements VersionedStorageAdapter {
  read<T>(
    key: string,
    version: number,
    validate: Validator<T>,
    fallback: T
  ): StorageReadResult<T> {
    if (!isBrowser()) {
      return { data: fallback, recoveredFromCorruption: false }
    }

    try {
      const rawText = window.localStorage.getItem(key)
      if (!rawText) {
        return { data: fallback, recoveredFromCorruption: false }
      }

      const parsed: unknown = JSON.parse(rawText)
      if (!isEnvelope(parsed) || parsed.version !== version) {
        this.safeResetCorrupted(key, version, fallback)
        return {
          data: fallback,
          recoveredFromCorruption: true,
          error: "Storage schema version mismatch; reset to safe defaults.",
        }
      }

      const validated = validate(parsed.data)
      if (validated === null) {
        this.safeResetCorrupted(key, version, fallback)
        return {
          data: fallback,
          recoveredFromCorruption: true,
          error: "Stored data failed validation; reset to safe defaults.",
        }
      }

      return { data: validated, recoveredFromCorruption: false }
    } catch (err) {
      this.safeResetCorrupted(key, version, fallback)
      return {
        data: fallback,
        recoveredFromCorruption: true,
        error: err instanceof Error ? err.message : "Corrupted JSON in local storage.",
      }
    }
  }

  write<T>(key: string, version: number, data: T): StorageWriteResult {
    if (!isBrowser()) {
      return { ok: true }
    }

    try {
      const envelope: VersionedEnvelope<T> = {
        version,
        updatedAt: new Date().toISOString(),
        data,
      }
      window.localStorage.setItem(key, JSON.stringify(envelope))
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to persist data to local storage.",
      }
    }
  }

  remove(key: string): void {
    if (!isBrowser()) return
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Ignore storage removal errors in restricted environments
    }
  }

  private safeResetCorrupted<T>(key: string, version: number, fallback: T): void {
    try {
      const envelope: VersionedEnvelope<T> = {
        version,
        updatedAt: new Date().toISOString(),
        data: fallback,
      }
      window.localStorage.setItem(key, JSON.stringify(envelope))
    } catch {
      // Ignore if storage quota or security policy blocks writes
    }
  }
}

export const versionedStorage: VersionedStorageAdapter = new LocalVersionedStorageAdapter()
