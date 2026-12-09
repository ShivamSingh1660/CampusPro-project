export type CalendarViewMode = "month" | "week" | "day" | "agenda"

export type CalendarEventType =
  | "interview"
  | "study_session"
  | "mock_test"
  | "application_deadline"
  | "application_submitted"
  | "reminder"

export type EventPriority = "Low" | "Medium" | "High"

export type StudySessionStatus = "Planned" | "Completed" | "Skipped"

export interface StudySessionRecord {
  id: string
  userId: string
  title: string
  subjectId?: string
  topicId?: string
  subjectLabel: string
  date: string // YYYY-MM-DD local date
  startTime: string // HH:mm
  endTime: string // HH:mm
  description: string
  priority: EventPriority
  status: StudySessionStatus
  createdAt: string
  updatedAt: string
}

export interface CreateStudySessionInput {
  title: string
  subjectId?: string
  topicId?: string
  subjectLabel: string
  date: string
  startTime: string
  endTime: string
  description: string
  priority: EventPriority
  status?: StudySessionStatus
}

export interface UpdateStudySessionInput {
  title?: string
  subjectId?: string
  topicId?: string
  subjectLabel?: string
  date?: string
  startTime?: string
  endTime?: string
  description?: string
  priority?: EventPriority
  status?: StudySessionStatus
}

export interface CalendarReminderRecord {
  id: string
  userId: string
  title: string
  date: string // YYYY-MM-DD local date
  time?: string // Optional HH:mm
  description: string
  priority: EventPriority
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateReminderInput {
  title: string
  date: string
  time?: string
  description: string
  priority: EventPriority
}

export interface UpdateReminderInput {
  title?: string
  date?: string
  time?: string
  description?: string
  priority?: EventPriority
  completed?: boolean
}

export interface UnifiedCalendarEvent {
  id: string
  sourceType: CalendarEventType
  sourceId: string
  title: string
  subtitle: string
  dateKey: string // YYYY-MM-DD
  timeLabel: string // "10:00 AM" or "All day"
  sortMinutes: number // minutes since 00:00 for deterministic daily sorting
  timestampMs: number
  priority?: EventPriority
  statusLabel: string
  isCompleted: boolean
  isOverdue: boolean
  href?: string
  applicationId?: string
  studySession?: StudySessionRecord
  reminder?: CalendarReminderRecord
}

export interface CalendarAgendaBuckets {
  todayKey: string
  tomorrowKey: string
  todayEvents: UnifiedCalendarEvent[]
  tomorrowEvents: UnifiedCalendarEvent[]
  next7DaysEvents: UnifiedCalendarEvent[]
  overdueEvents: UnifiedCalendarEvent[]
  nextUpcomingEvent: UnifiedCalendarEvent | null
  todaysStudySessions: UnifiedCalendarEvent[]
  upcomingInterviews: UnifiedCalendarEvent[]
}
