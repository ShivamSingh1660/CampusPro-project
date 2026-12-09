import type { UnifiedCalendarEvent } from "@/features/calendar/types/calendar"
import type {
  NotificationCategoryPreferences,
  PasswordStrengthReport,
  RegionalPreferences,
  UserSettingsRecord,
} from "@/features/settings/types/settings"

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthReport {
  const hasMinLength = password.length >= 8
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)

  let score = 0
  if (hasMinLength) score++
  if (hasUppercase && hasLowercase) score++
  if (hasNumber) score++
  if (hasSymbol || password.length >= 12) score++

  const label: PasswordStrengthReport["label"] =
    score <= 1 ? "Too Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong"

  return {
    score,
    label,
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
  }
}

export function countEnabledNotificationCategories(
  categories: NotificationCategoryPreferences
): number {
  return Object.values(categories).filter(Boolean).length
}

export function filterCalendarAlertsBySettings(
  events: UnifiedCalendarEvent[],
  settings: UserSettingsRecord
): UnifiedCalendarEvent[] {
  if (!settings.notifications.inAppEnabled) return []

  const cats = settings.notifications.categories
  return events.filter((ev) => {
    if (ev.sourceType === "interview") return cats.interviews
    if (
      ev.sourceType === "application_deadline" ||
      ev.sourceType === "application_submitted"
    ) {
      return cats.applicationDeadlines
    }
    if (ev.sourceType === "study_session") return cats.studySessions
    if (ev.sourceType === "mock_test") return cats.mockTests
    if (ev.sourceType === "reminder") return cats.preparation || cats.interviews
    return true
  })
}

export function formatDateWithPreferences(
  isoOrDateKey: string,
  regional: RegionalPreferences
): string {
  const parsed = new Date(isoOrDateKey)
  if (Number.isNaN(parsed.getTime())) return isoOrDateKey

  const day = String(parsed.getDate()).padStart(2, "0")
  const monthNum = String(parsed.getMonth() + 1).padStart(2, "0")
  const year = String(parsed.getFullYear())

  if (regional.dateFormat === "YYYY-MM-DD") {
    return `${year}-${monthNum}-${day}`
  }
  if (regional.dateFormat === "MM/DD/YYYY") {
    return `${monthNum}/${day}/${year}`
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(regional.timeZone !== "Auto (Browser Local)"
      ? { timeZone: regional.timeZone }
      : {}),
  })
}

export function formatTimeWithPreferences(
  isoDate: string,
  regional: RegionalPreferences
): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return ""
  return parsed.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: regional.timeFormat === "12h",
    ...(regional.timeZone !== "Auto (Browser Local)"
      ? { timeZone: regional.timeZone }
      : {}),
  })
}
