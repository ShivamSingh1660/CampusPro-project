import type { AptitudeSessionRecord } from "@/features/analytics/types/analytics"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { Application } from "@/features/applications/types/application"
import type {
  CalendarAgendaBuckets,
  CalendarReminderRecord,
  StudySessionRecord,
  UnifiedCalendarEvent,
} from "@/features/calendar/types/calendar"
import {
  addDaysToDateKey,
  combineLocalDateAndTimeMs,
  formatTime24,
  time24ToMinutes,
  toLocalDateKey,
} from "@/features/calendar/utils/dateUtils"
import { deriveScheduledInterviews } from "@/features/interviews/utils/interviewCalculations"
import type { Job } from "@/features/jobs/types/job"
import type { ActiveMockTestSession } from "@/features/mock-tests/types/mockTest"

function formatLocalTimeFromTimestamp(timestampMs: number): {
  dateKey: string
  timeLabel: string
  sortMinutes: number
} {
  const d = new Date(timestampMs)
  return {
    dateKey: toLocalDateKey(d),
    timeLabel: d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }),
    sortMinutes: d.getHours() * 60 + d.getMinutes(),
  }
}

export function sortCalendarEvents(
  events: UnifiedCalendarEvent[]
): UnifiedCalendarEvent[] {
  return [...events].sort((a, b) => {
    if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey)
    if (a.sortMinutes !== b.sortMinutes) return a.sortMinutes - b.sortMinutes
    return a.title.localeCompare(b.title)
  })
}

export function buildUnifiedCalendarEvents(params: {
  trackedApplications: TrackedApplication[]
  applications: Application[]
  jobs: Job[]
  studySessions: StudySessionRecord[]
  reminders: CalendarReminderRecord[]
  aptitudeSessions: AptitudeSessionRecord[]
  activeMockTest?: ActiveMockTestSession | null
  nowMs?: number
}): UnifiedCalendarEvent[] {
  const nowMs = params.nowMs ?? Date.now()
  const todayKey = toLocalDateKey(new Date(nowMs))
  const events: UnifiedCalendarEvent[] = []

  // 1. Interviews derived strictly from Interview-stage Applications with scheduledAt
  const { scheduled } = deriveScheduledInterviews(params.trackedApplications, nowMs)
  for (const interview of scheduled) {
    const info = formatLocalTimeFromTimestamp(interview.timestamp)
    events.push({
      id: `cal_int_${interview.application.id}`,
      sourceType: "interview",
      sourceId: interview.application.id,
      applicationId: interview.application.id,
      title: `${interview.companyName} — ${interview.round}`,
      subtitle: `${interview.jobTitle}${
        interview.interviewType ? ` • ${interview.interviewType}` : ""
      }`,
      dateKey: info.dateKey,
      timeLabel: info.timeLabel,
      sortMinutes: info.sortMinutes,
      timestampMs: interview.timestamp,
      priority: "High",
      statusLabel: interview.isUpcoming ? "Scheduled" : "Completed",
      isCompleted: !interview.isUpcoming,
      isOverdue: false,
      href: "/interviews",
    })
  }

  // 2. Study Sessions
  for (const session of params.studySessions) {
    const endMs = combineLocalDateAndTimeMs(session.date, session.endTime)
    const startMs = combineLocalDateAndTimeMs(session.date, session.startTime)
    const isCompleted = session.status !== "Planned"
    const isOverdue =
      session.status === "Planned" &&
      (session.date < todayKey || (!Number.isNaN(endMs) && endMs < nowMs))

    events.push({
      id: `cal_study_${session.id}`,
      sourceType: "study_session",
      sourceId: session.id,
      title: session.title,
      subtitle: `${session.subjectLabel} • ${formatTime24(
        session.startTime
      )}–${formatTime24(session.endTime)}`,
      dateKey: session.date,
      timeLabel: formatTime24(session.startTime),
      sortMinutes: time24ToMinutes(session.startTime),
      timestampMs: Number.isNaN(startMs) ? nowMs : startMs,
      priority: session.priority,
      statusLabel: isOverdue ? "Overdue" : session.status,
      isCompleted,
      isOverdue,
      href: session.subjectId ? `/preparation/${session.subjectId}` : "/preparation",
      studySession: session,
    })
  }

  // 3. Personal Reminders (kept separate from interviews/applications)
  for (const reminder of params.reminders) {
    const remMs = combineLocalDateAndTimeMs(reminder.date, reminder.time)
    const isOverdue =
      !reminder.completed &&
      (reminder.date < todayKey ||
        (Boolean(reminder.time) && !Number.isNaN(remMs) && remMs < nowMs))

    events.push({
      id: `cal_rem_${reminder.id}`,
      sourceType: "reminder",
      sourceId: reminder.id,
      title: reminder.title,
      subtitle: reminder.description || "Personal reminder",
      dateKey: reminder.date,
      timeLabel: formatTime24(reminder.time),
      sortMinutes: time24ToMinutes(reminder.time),
      timestampMs: Number.isNaN(remMs) ? nowMs : remMs,
      priority: reminder.priority,
      statusLabel: reminder.completed
        ? "Completed"
        : isOverdue
        ? "Overdue"
        : "Pending",
      isCompleted: reminder.completed,
      isOverdue,
      reminder,
    })
  }

  // 4. Mock Tests (completed + active)
  for (const session of params.aptitudeSessions) {
    if (session.sessionKind !== "mock_test") continue
    const ts = Date.parse(session.completedAt)
    if (Number.isNaN(ts)) continue
    const info = formatLocalTimeFromTimestamp(ts)
    events.push({
      id: `cal_mt_${session.id}`,
      sourceType: "mock_test",
      sourceId: session.id,
      title: session.testName || `${session.category} Mock Test`,
      subtitle: `Completed • Score ${session.correct}/${session.totalQuestions} (${Math.round(
        session.accuracy
      )}%)`,
      dateKey: info.dateKey,
      timeLabel: info.timeLabel,
      sortMinutes: info.sortMinutes,
      timestampMs: ts,
      statusLabel: "Completed",
      isCompleted: true,
      isOverdue: false,
      href: "/mock-tests",
    })
  }

  if (params.activeMockTest && !params.activeMockTest.submitted) {
    const startTs = Date.parse(params.activeMockTest.startedAtIso)
    if (!Number.isNaN(startTs)) {
      const info = formatLocalTimeFromTimestamp(startTs)
      events.push({
        id: `cal_mt_active_${params.activeMockTest.id}`,
        sourceType: "mock_test",
        sourceId: params.activeMockTest.id,
        title: `${params.activeMockTest.testName} (In Progress)`,
        subtitle: `${params.activeMockTest.questionIds.length} MCQs • Resume in Mock Tests`,
        dateKey: info.dateKey,
        timeLabel: info.timeLabel,
        sortMinutes: info.sortMinutes,
        timestampMs: startTs,
        priority: "High",
        statusLabel: "In Progress",
        isCompleted: false,
        isOverdue: false,
        href: "/mock-tests",
      })
    }
  }

  // 5. Job Application Deadlines from Jobs Catalog (non-fabricated)
  const jobById = new Map(params.jobs.map((j) => [j.id, j]))
  for (const job of params.jobs) {
    if (!job.isActive) continue
    const deadlineMs = Date.parse(job.deadline)
    if (Number.isNaN(deadlineMs)) continue
    const d = new Date(deadlineMs)
    const dateKey = toLocalDateKey(d)
    const endOfDayMs = combineLocalDateAndTimeMs(dateKey)

    events.push({
      id: `cal_deadline_${job.id}`,
      sourceType: "application_deadline",
      sourceId: job.id,
      title: `Deadline: ${job.title}`,
      subtitle: `${job.companyName} • ${job.employmentType} (${job.workMode})`,
      dateKey,
      timeLabel: "Deadline",
      sortMinutes: 23 * 60 + 55,
      timestampMs: Number.isNaN(endOfDayMs) ? deadlineMs : endOfDayMs,
      priority: "Medium",
      statusLabel: dateKey < todayKey ? "Closed" : "Open",
      isCompleted: dateKey < todayKey,
      isOverdue: false,
      href: "/jobs",
    })
  }

  // 6. Submitted Application dates
  for (const app of params.applications) {
    const appliedMs = Date.parse(app.appliedAt)
    if (Number.isNaN(appliedMs)) continue
    const job = jobById.get(app.jobId)
    const info = formatLocalTimeFromTimestamp(appliedMs)
    events.push({
      id: `cal_app_${app.id}`,
      sourceType: "application_submitted",
      sourceId: app.id,
      title: `Applied: ${job?.title ?? "Opportunity"}`,
      subtitle: `${job?.companyName ?? "Company"} • Status: ${app.status}`,
      dateKey: info.dateKey,
      timeLabel: info.timeLabel,
      sortMinutes: info.sortMinutes,
      timestampMs: appliedMs,
      statusLabel: app.status,
      isCompleted: true,
      isOverdue: false,
      href: "/applications",
    })
  }

  return sortCalendarEvents(events)
}

export function computeCalendarAgendaBuckets(
  events: UnifiedCalendarEvent[],
  nowMs = Date.now()
): CalendarAgendaBuckets {
  const todayKey = toLocalDateKey(new Date(nowMs))
  const tomorrowKey = addDaysToDateKey(todayKey, 1)
  const plus7Key = addDaysToDateKey(todayKey, 7)

  const todayEvents = sortCalendarEvents(
    events.filter((ev) => ev.dateKey === todayKey)
  )
  const tomorrowEvents = sortCalendarEvents(
    events.filter((ev) => ev.dateKey === tomorrowKey)
  )
  const next7DaysEvents = sortCalendarEvents(
    events.filter((ev) => ev.dateKey >= todayKey && ev.dateKey <= plus7Key)
  )
  const overdueEvents = sortCalendarEvents(
    events.filter((ev) => ev.isOverdue)
  )

  const upcomingCandidates = sortCalendarEvents(
    events.filter((ev) => !ev.isCompleted && ev.timestampMs >= nowMs)
  )

  const nextUpcomingEvent = upcomingCandidates[0] ?? null
  const todaysStudySessions = todayEvents.filter(
    (ev) => ev.sourceType === "study_session"
  )
  const upcomingInterviews = upcomingCandidates.filter(
    (ev) => ev.sourceType === "interview"
  )

  return {
    todayKey,
    tomorrowKey,
    todayEvents,
    tomorrowEvents,
    next7DaysEvents,
    overdueEvents,
    nextUpcomingEvent,
    todaysStudySessions,
    upcomingInterviews,
  }
}
