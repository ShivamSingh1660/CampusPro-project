import type {
  DateFormatPreference,
  NotificationCategoryPreferences,
  ReminderLeadTime,
  TimeFormatPreference,
  UiDensity,
  UpdateUserSettingsInput,
  UserSettingsRecord,
} from "@/features/settings/types/settings"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"

export interface SettingsRepository {
  getByUser(userId: string): Promise<UserSettingsRecord>
  update(userId: string, patch: UpdateUserSettingsInput): Promise<UserSettingsRecord>
  resetToDefaults(userId: string): Promise<UserSettingsRecord>
}

const SETTINGS_STORAGE_VERSION = 1

const VALID_DENSITIES: ReadonlySet<UiDensity> = new Set(["comfortable", "compact"])
const VALID_LEAD_TIMES: ReadonlySet<ReminderLeadTime> = new Set([
  "same_day",
  "1_day_before",
  "2_days_before",
])
const VALID_DATE_FORMATS: ReadonlySet<DateFormatPreference> = new Set([
  "DD MMM YYYY",
  "MM/DD/YYYY",
  "YYYY-MM-DD",
])
const VALID_TIME_FORMATS: ReadonlySet<TimeFormatPreference> = new Set(["12h", "24h"])

export function createDefaultUserSettings(userId: string): UserSettingsRecord {
  return {
    id: `settings_${userId}`,
    userId,
    schemaVersion: SETTINGS_STORAGE_VERSION,
    appearance: {
      uiDensity: "comfortable",
    },
    notifications: {
      inAppEnabled: true,
      categories: {
        interviews: true,
        applicationDeadlines: true,
        studySessions: true,
        mockTests: true,
        preparation: true,
        productUpdates: false,
      },
      reminderLeadTime: "1_day_before",
      emailNotificationsSupported: false,
    },
    privacy: {
      includeNotesInExport: true,
      publicProfileSupported: false,
    },
    regional: {
      language: "en",
      dateFormat: "DD MMM YYYY",
      timeFormat: "12h",
      timeZone: "Auto (Browser Local)",
    },
    updatedAt: "2026-12-09T00:00:00.000Z",
  }
}

function sanitizeSettingsRecord(raw: unknown): UserSettingsRecord | null {
  if (typeof raw !== "object" || raw === null) return null
  const r = raw as Record<string, unknown>
  if (typeof r.userId !== "string" || r.userId.length === 0) return null

  const defaults = createDefaultUserSettings(r.userId)
  const rawApp =
    typeof r.appearance === "object" && r.appearance !== null
      ? (r.appearance as Record<string, unknown>)
      : {}
  const rawNotif =
    typeof r.notifications === "object" && r.notifications !== null
      ? (r.notifications as Record<string, unknown>)
      : {}
  const rawCats =
    typeof rawNotif.categories === "object" && rawNotif.categories !== null
      ? (rawNotif.categories as Record<string, unknown>)
      : {}
  const rawPrivacy =
    typeof r.privacy === "object" && r.privacy !== null
      ? (r.privacy as Record<string, unknown>)
      : {}
  const rawRegional =
    typeof r.regional === "object" && r.regional !== null
      ? (r.regional as Record<string, unknown>)
      : {}

  const categories: NotificationCategoryPreferences = {
    interviews:
      typeof rawCats.interviews === "boolean"
        ? rawCats.interviews
        : defaults.notifications.categories.interviews,
    applicationDeadlines:
      typeof rawCats.applicationDeadlines === "boolean"
        ? rawCats.applicationDeadlines
        : defaults.notifications.categories.applicationDeadlines,
    studySessions:
      typeof rawCats.studySessions === "boolean"
        ? rawCats.studySessions
        : defaults.notifications.categories.studySessions,
    mockTests:
      typeof rawCats.mockTests === "boolean"
        ? rawCats.mockTests
        : defaults.notifications.categories.mockTests,
    preparation:
      typeof rawCats.preparation === "boolean"
        ? rawCats.preparation
        : defaults.notifications.categories.preparation,
    productUpdates:
      typeof rawCats.productUpdates === "boolean"
        ? rawCats.productUpdates
        : defaults.notifications.categories.productUpdates,
  }

  return {
    id:
      typeof r.id === "string" && r.id.length > 0 ? r.id : defaults.id,
    userId: r.userId,
    schemaVersion: SETTINGS_STORAGE_VERSION,
    appearance: {
      uiDensity: VALID_DENSITIES.has(rawApp.uiDensity as UiDensity)
        ? (rawApp.uiDensity as UiDensity)
        : defaults.appearance.uiDensity,
    },
    notifications: {
      inAppEnabled:
        typeof rawNotif.inAppEnabled === "boolean"
          ? rawNotif.inAppEnabled
          : defaults.notifications.inAppEnabled,
      categories,
      reminderLeadTime: VALID_LEAD_TIMES.has(
        rawNotif.reminderLeadTime as ReminderLeadTime
      )
        ? (rawNotif.reminderLeadTime as ReminderLeadTime)
        : defaults.notifications.reminderLeadTime,
      emailNotificationsSupported: false,
    },
    privacy: {
      includeNotesInExport:
        typeof rawPrivacy.includeNotesInExport === "boolean"
          ? rawPrivacy.includeNotesInExport
          : defaults.privacy.includeNotesInExport,
      publicProfileSupported: false,
    },
    regional: {
      language: "en",
      dateFormat: VALID_DATE_FORMATS.has(
        rawRegional.dateFormat as DateFormatPreference
      )
        ? (rawRegional.dateFormat as DateFormatPreference)
        : defaults.regional.dateFormat,
      timeFormat: VALID_TIME_FORMATS.has(
        rawRegional.timeFormat as TimeFormatPreference
      )
        ? (rawRegional.timeFormat as TimeFormatPreference)
        : defaults.regional.timeFormat,
      timeZone:
        typeof rawRegional.timeZone === "string" && rawRegional.timeZone.trim()
          ? rawRegional.timeZone
          : defaults.regional.timeZone,
    },
    updatedAt:
      typeof r.updatedAt === "string" ? r.updatedAt : defaults.updatedAt,
  }
}

function validateSettingsList(raw: unknown): UserSettingsRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: UserSettingsRecord[] = []
  for (const item of raw) {
    const clean = sanitizeSettingsRecord(item)
    if (!clean) continue
    if (seen.has(clean.userId)) continue
    seen.add(clean.userId)
    valid.push(clean)
  }
  return valid
}

export class LocalSettingsRepository implements SettingsRepository {
  private readAll(): UserSettingsRecord[] {
    return versionedStorage.read<UserSettingsRecord[]>(
      STORAGE_KEYS.USER_SETTINGS,
      SETTINGS_STORAGE_VERSION,
      validateSettingsList,
      []
    ).data
  }

  private writeAll(records: UserSettingsRecord[]): void {
    const res = versionedStorage.write(
      STORAGE_KEYS.USER_SETTINGS,
      SETTINGS_STORAGE_VERSION,
      records
    )
    if (!res.ok) {
      throw new Error(res.error || "Failed to persist user settings.")
    }
  }

  async getByUser(userId: string): Promise<UserSettingsRecord> {
    const existing = this.readAll().find((item) => item.userId === userId)
    return existing ?? createDefaultUserSettings(userId)
  }

  async update(
    userId: string,
    patch: UpdateUserSettingsInput
  ): Promise<UserSettingsRecord> {
    const all = this.readAll()
    const existing = all.find((item) => item.userId === userId)
    const current = existing ?? createDefaultUserSettings(userId)
    const now = new Date().toISOString()

    const next = sanitizeSettingsRecord({
      ...current,
      appearance: {
        ...current.appearance,
        ...patch.appearance,
      },
      notifications: {
        ...current.notifications,
        ...(patch.notifications?.inAppEnabled !== undefined
          ? { inAppEnabled: patch.notifications.inAppEnabled }
          : {}),
        ...(patch.notifications?.reminderLeadTime !== undefined
          ? { reminderLeadTime: patch.notifications.reminderLeadTime }
          : {}),
        categories: {
          ...current.notifications.categories,
          ...patch.notifications?.categories,
        },
        emailNotificationsSupported: false,
      },
      privacy: {
        ...current.privacy,
        ...patch.privacy,
        publicProfileSupported: false,
      },
      regional: {
        ...current.regional,
        ...patch.regional,
        language: "en",
      },
      updatedAt: now,
    })

    if (!next) {
      throw new Error("Invalid settings payload.")
    }

    const nextAll = existing
      ? all.map((item) => (item.userId === userId ? next : item))
      : [next, ...all]

    this.writeAll(nextAll)
    domainEvents.emit("settings:changed", { userId })
    return next
  }

  async resetToDefaults(userId: string): Promise<UserSettingsRecord> {
    const all = this.readAll()
    const fresh: UserSettingsRecord = {
      ...createDefaultUserSettings(userId),
      updatedAt: new Date().toISOString(),
    }
    const nextAll = all.some((item) => item.userId === userId)
      ? all.map((item) => (item.userId === userId ? fresh : item))
      : [fresh, ...all]
    this.writeAll(nextAll)
    domainEvents.emit("settings:changed", { userId })
    return fresh
  }
}

export const settingsRepository: SettingsRepository = new LocalSettingsRepository()
