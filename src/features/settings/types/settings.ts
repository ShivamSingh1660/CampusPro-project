export type SettingsSectionId =
  | "overview"
  | "account"
  | "security"
  | "appearance"
  | "notifications"
  | "privacy"
  | "regional"
  | "help"

export type UiDensity = "comfortable" | "compact"

export type ReminderLeadTime = "same_day" | "1_day_before" | "2_days_before"

export type DateFormatPreference = "DD MMM YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD"
export type TimeFormatPreference = "12h" | "24h"

export interface AppearancePreferences {
  uiDensity: UiDensity
}

export interface NotificationCategoryPreferences {
  interviews: boolean
  applicationDeadlines: boolean
  studySessions: boolean
  mockTests: boolean
  preparation: boolean
  productUpdates: boolean
}

export interface NotificationPreferences {
  inAppEnabled: boolean
  categories: NotificationCategoryPreferences
  reminderLeadTime: ReminderLeadTime
  emailNotificationsSupported: false
}

export interface PrivacyPreferences {
  includeNotesInExport: boolean
  publicProfileSupported: false
}

export interface RegionalPreferences {
  language: "en"
  dateFormat: DateFormatPreference
  timeFormat: TimeFormatPreference
  timeZone: string
}

/**
 * Persisted user settings record (strictly free of passwords, tokens, or secrets).
 * Theme selection itself is delegated directly to next-themes (ThemeProvider).
 */
export interface UserSettingsRecord {
  id: string
  userId: string
  schemaVersion: number
  appearance: AppearancePreferences
  notifications: NotificationPreferences
  privacy: PrivacyPreferences
  regional: RegionalPreferences
  updatedAt: string
}

export interface UpdateUserSettingsInput {
  appearance?: Partial<AppearancePreferences>
  notifications?: {
    inAppEnabled?: boolean
    categories?: Partial<NotificationCategoryPreferences>
    reminderLeadTime?: ReminderLeadTime
  }
  privacy?: Partial<PrivacyPreferences>
  regional?: Partial<RegionalPreferences>
}

export interface AuthOperationResult {
  supported: boolean
  requiresBackend: boolean
  ok: boolean
  message: string
}

export interface PasswordStrengthReport {
  score: number // 0 - 4
  label: "Too Weak" | "Fair" | "Good" | "Strong"
  hasMinLength: boolean
  hasUppercase: boolean
  hasLowercase: boolean
  hasNumber: boolean
}
