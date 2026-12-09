import {
  aptitudeProgressRepository,
} from "@/features/analytics/services/aptitudeProgressRepository"
import { codingProgressRepository } from "@/features/analytics/services/codingProgressRepository"
import { preparationProgressRepository } from "@/features/analytics/services/preparationProgressRepository"
import { applicationService } from "@/features/applications/services/applicationService"
import { reminderRepository } from "@/features/calendar/services/reminderRepository"
import { studySessionRepository } from "@/features/calendar/services/studySessionRepository"
import { communicationRepository } from "@/features/communication/services/communicationRepository"
import { companyPrepRepository } from "@/features/companies/services/companyPrepRepository"
import { interviewChecklistRepository } from "@/features/interviews/services/interviewChecklistRepository"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import { savedJobRepository } from "@/features/jobs/services/savedJobRepository"
import { profileRepository } from "@/features/profile/services/profileRepository"
import {
  settingsRepository,
  type SettingsRepository,
} from "@/features/settings/services/settingsRepository"
import type {
  AuthOperationResult,
  UpdateUserSettingsInput,
  UserSettingsRecord,
} from "@/features/settings/types/settings"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

const USER_SCOPED_ARRAY_STORAGE_KEYS = [
  STORAGE_KEYS.APPLICATIONS,
  STORAGE_KEYS.SAVED_JOBS,
  STORAGE_KEYS.RECENTLY_VIEWED_JOBS,
  STORAGE_KEYS.INTERVIEW_PRACTICE,
  STORAGE_KEYS.INTERVIEW_CHECKLISTS,
  STORAGE_KEYS.CODING_ACTIVITY,
  STORAGE_KEYS.APTITUDE_SESSIONS,
  STORAGE_KEYS.PREPARATION_PROGRESS,
  STORAGE_KEYS.COMMUNICATION_WORKSPACE,
  STORAGE_KEYS.COMPANY_PREP,
  STORAGE_KEYS.STUDY_SESSIONS,
  STORAGE_KEYS.CALENDAR_REMINDERS,
  STORAGE_KEYS.USER_SETTINGS,
] as const

export class SettingsService {
  private readonly repo: SettingsRepository

  constructor(repo: SettingsRepository) {
    this.repo = repo
  }

  async getUserSettings(
    userId = getCurrentUserContext().id
  ): Promise<UserSettingsRecord> {
    return this.repo.getByUser(userId)
  }

  async updateSettings(
    patch: UpdateUserSettingsInput,
    userId = getCurrentUserContext().id
  ): Promise<UserSettingsRecord> {
    return this.repo.update(userId, patch)
  }

  async resetToDefaults(
    userId = getCurrentUserContext().id
  ): Promise<UserSettingsRecord> {
    return this.repo.resetToDefaults(userId)
  }

  /**
   * Security boundary: Never stores plaintext passwords or fakes password changes.
   * Requires backend authentication provider integration.
   */
  async requestPasswordChange(input: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }): Promise<AuthOperationResult> {
    if (!input.currentPassword) {
      return {
        supported: false,
        requiresBackend: true,
        ok: false,
        message: "Please enter your current password.",
      }
    }
    if (input.newPassword.length < 8) {
      return {
        supported: false,
        requiresBackend: true,
        ok: false,
        message: "New password must be at least 8 characters long.",
      }
    }
    if (input.newPassword !== input.confirmPassword) {
      return {
        supported: false,
        requiresBackend: true,
        ok: false,
        message: "New password and confirmation do not match.",
      }
    }
    if (input.currentPassword === input.newPassword) {
      return {
        supported: false,
        requiresBackend: true,
        ok: false,
        message: "New password must differ from your current password.",
      }
    }

    return {
      supported: false,
      requiresBackend: true,
      ok: false,
      message:
        "Password updates require backend authentication integration. No password was modified or stored locally.",
    }
  }

  async requestSignOutOtherSessions(): Promise<AuthOperationResult> {
    return {
      supported: false,
      requiresBackend: true,
      ok: false,
      message:
        "Remote session revocation requires backend authentication integration.",
    }
  }

  async requestAccountDeletion(confirmationText: string): Promise<AuthOperationResult> {
    if (confirmationText.trim() !== "DELETE") {
      return {
        supported: false,
        requiresBackend: true,
        ok: false,
        message: 'Type "DELETE" to confirm account deletion.',
      }
    }

    return {
      supported: false,
      requiresBackend: true,
      ok: false,
      message:
        "Permanent account deletion requires backend authentication integration. No authentication account was removed.",
    }
  }

  /**
   * Exports all user-owned non-sensitive CampusPro records as a structured JSON object.
   * Explicitly excludes any passwords, secrets, or tokens.
   */
  async exportUserData(
    userId = getCurrentUserContext().id
  ): Promise<Record<string, unknown>> {
    const [
      settings,
      profile,
      applications,
      savedJobs,
      companyPreps,
      preparationProgress,
      interviewPractice,
      interviewChecklists,
      codingActivity,
      aptitudeAndMockTests,
      communicationWorkspace,
      studySessions,
      reminders,
    ] = await Promise.all([
      this.repo.getByUser(userId),
      profileRepository.getByUserId(userId),
      applicationService.getUserApplications(userId),
      savedJobRepository.getAllByUser(userId),
      companyPrepRepository.getAllByUser(userId),
      preparationProgressRepository.getAllByUser(userId),
      interviewPracticeRepository.getAllByUser(userId),
      interviewChecklistRepository.getAllByUser(userId),
      codingProgressRepository.getAllByUser(userId),
      aptitudeProgressRepository.getAllByUser(userId),
      communicationRepository.getByUser(userId),
      studySessionRepository.getAllByUser(userId),
      reminderRepository.getAllByUser(userId),
    ])

    const sanitizeNotes = settings.privacy.includeNotesInExport

    return {
      exportSchemaVersion: 1,
      exportedAt: new Date().toISOString(),
      userId,
      noteIncluded: sanitizeNotes,
      data: {
        settings,
        profile,
        applications: sanitizeNotes
          ? applications
          : applications.map((a) => ({ ...a, notes: "[excluded by preference]" })),
        savedJobs,
        companyPreparation: sanitizeNotes
          ? companyPreps
          : companyPreps.map((c) => ({ ...c, notes: [], userSelectionNotes: "" })),
        preparationProgress: sanitizeNotes
          ? preparationProgress
          : preparationProgress.map((p) => ({ ...p, notes: "", revisionNotes: "" })),
        interviewPractice: sanitizeNotes
          ? interviewPractice
          : interviewPractice.map((q) => ({ ...q, answer: "" })),
        interviewChecklists,
        codingActivity,
        aptitudeAndMockTests,
        communicationWorkspace: sanitizeNotes
          ? communicationWorkspace
          : {
              userId,
              selfIntro: { updatedAt: communicationWorkspace.selfIntro.updatedAt },
              exercisesCount: communicationWorkspace.exercises.length,
            },
        studySessions,
        reminders,
      },
    }
  }

  /**
   * Clears ONLY current user's local records from versioned user-scoped storage keys.
   * Never deletes shared catalogs (JOBS_CATALOG) or records owned by other userIds.
   */
  async clearCurrentUserLocalData(
    userId = getCurrentUserContext().id
  ): Promise<{ clearedKeysCount: number }> {
    let clearedKeysCount = 0

    for (const key of USER_SCOPED_ARRAY_STORAGE_KEYS) {
      const current = versionedStorage.read<unknown[]>(
        key,
        1,
        (raw) => (Array.isArray(raw) ? raw : null),
        []
      ).data

      if (current.length === 0) continue

      const remaining = current.filter((item) => {
        if (typeof item !== "object" || item === null) return false
        const r = item as Record<string, unknown>
        return r.userId !== userId
      })

      if (remaining.length !== current.length) {
        versionedStorage.write(key, 1, remaining)
        clearedKeysCount++
      }
    }

    // Clear active mock test session only if owned by userId
    const activeMockRes = versionedStorage.read<Record<string, unknown> | null>(
      STORAGE_KEYS.MOCK_TEST_ACTIVE_SESSION,
      1,
      (raw) =>
        typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : null,
      null
    ).data
    if (activeMockRes && activeMockRes.userId === userId) {
      versionedStorage.remove(STORAGE_KEYS.MOCK_TEST_ACTIVE_SESSION)
      clearedKeysCount++
    }

    // Emit cross-module refresh events
    domainEvents.emit("settings:changed", { userId })
    domainEvents.emit("applications:changed", {
      userId,
      jobId: "",
      applicationId: "",
    })
    domainEvents.emit("savedJobs:changed", { userId, jobId: "", isSaved: false })
    domainEvents.emit("preparation:changed", { userId })
    domainEvents.emit("coding:changed", { userId, problemId: 0 })
    domainEvents.emit("studySessions:changed", { userId, sessionId: "" })
    domainEvents.emit("reminders:changed", { userId, reminderId: "" })
    domainEvents.emit("communication:changed", { userId })
    domainEvents.emit("companies:changed", { userId, companyId: "" })
    domainEvents.emit("interviews:practiceChanged", { userId, questionId: "" })

    return { clearedKeysCount }
  }
}

export const settingsService = new SettingsService(settingsRepository)
