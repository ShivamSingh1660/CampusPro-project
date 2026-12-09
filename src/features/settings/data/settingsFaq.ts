export interface SettingsFaqItem {
  id: string
  question: string
  answer: string
}

export const SETTINGS_APP_VERSION = "0.1.0"

export const SETTINGS_SUPPORTED_TIMEZONES = [
  "Auto (Browser Local)",
  "Asia/Kolkata",
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
] as const

export const SETTINGS_FAQS: SettingsFaqItem[] = [
  {
    id: "faq_storage",
    question: "Where is my CampusPro activity stored right now?",
    answer:
      "All job saves, applications, study sessions, practice answers, mock test history, and preferences are persisted locally in your browser using versioned storage adapters. No external backend or database is connected yet.",
  },
  {
    id: "faq_security",
    question: "Why do password changes, session revocation, and account deletion require backend integration?",
    answer:
      "CampusPro intentionally avoids simulating security actions or storing plaintext credentials in browser storage. Those operations require server-side authentication endpoints once the backend is connected.",
  },
  {
    id: "faq_notifications",
    question: "How do Notification Preferences affect CampusPro right now?",
    answer:
      "Notification category toggles immediately filter in-app reminder badges and alerts inside the Header bell popover and Calendar. Email and browser push delivery are disabled until notification transport is added.",
  },
  {
    id: "faq_export",
    question: "What is included in Export My Data?",
    answer:
      "The JSON export bundles your user-owned profile, applications, saved jobs, company prep, study sessions, reminders, coding/aptitude/mock test records, and settings—while excluding any auth tokens or passwords.",
  },
]
