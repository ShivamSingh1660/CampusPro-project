import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import {
  INTERVIEW_CHECKLIST_ITEMS,
  type InterviewChecklistRecord,
  type QuestionPracticeRecord,
  type ScheduledInterview,
} from "@/features/interviews/types/interview"

/**
 * Derives scheduled interviews directly from existing Application records.
 * Only applications with status === "Interview" and a valid scheduledAt date/time
 * are treated as scheduled interviews; unscheduled Interview-stage applications are
 * counted separately so users can schedule them without losing visibility.
 */
export function deriveScheduledInterviews(
  trackedItems: TrackedApplication[],
  nowMs = Date.now()
): {
  scheduled: ScheduledInterview[]
  upcoming: ScheduledInterview[]
  completed: ScheduledInterview[]
  awaitingSchedule: TrackedApplication[]
} {
  const scheduled: ScheduledInterview[] = []
  const awaitingSchedule: TrackedApplication[] = []

  for (const item of trackedItems) {
    if (item.application.status !== "Interview") continue

    const rawDate = item.application.interviewDetails?.scheduledAt?.trim() ?? ""
    const parsedTimestamp = rawDate ? Date.parse(rawDate) : Number.NaN

    if (!rawDate || Number.isNaN(parsedTimestamp)) {
      awaitingSchedule.push(item)
      continue
    }

    scheduled.push({
      application: item.application,
      job: item.job,
      companyName: item.job?.companyName ?? "Unknown Company",
      jobTitle: item.job?.title ?? "Opportunity Unavailable",
      scheduledAt: rawDate,
      timestamp: parsedTimestamp,
      isUpcoming: parsedTimestamp >= nowMs,
      round: item.application.interviewDetails?.round?.trim() || "Interview Round",
      interviewType: item.application.interviewDetails?.interviewType,
      prepNotes: item.application.interviewDetails?.prepNotes?.trim() || "",
    })
  }

  const upcoming = scheduled
    .filter((entry) => entry.isUpcoming)
    .sort((a, b) => a.timestamp - b.timestamp)

  const completed = scheduled
    .filter((entry) => !entry.isUpcoming)
    .sort((a, b) => b.timestamp - a.timestamp)

  return {
    scheduled: [...upcoming, ...completed],
    upcoming,
    completed,
    awaitingSchedule,
  }
}

export function getUpcomingInterviewsCount(
  scheduled: ScheduledInterview[],
  nowMs = Date.now()
): number {
  return scheduled.filter((item) => item.timestamp >= nowMs).length
}

export function getCompletedInterviewsCount(
  scheduled: ScheduledInterview[],
  nowMs = Date.now()
): number {
  return scheduled.filter((item) => item.timestamp < nowMs).length
}

/**
 * Business rule: "Interviews This Week" counts upcoming scheduled interviews
 * occurring within the next 7 days from nowMs (inclusive).
 */
export function getInterviewsThisWeekCount(
  scheduled: ScheduledInterview[],
  nowMs = Date.now()
): number {
  const sevenDaysFromNow = nowMs + 7 * 24 * 60 * 60 * 1000
  return scheduled.filter(
    (item) => item.timestamp >= nowMs && item.timestamp <= sevenDaysFromNow
  ).length
}

export function getNextUpInterview(
  scheduled: ScheduledInterview[],
  nowMs = Date.now()
): ScheduledInterview | null {
  const upcoming = scheduled
    .filter((item) => item.timestamp >= nowMs)
    .sort((a, b) => a.timestamp - b.timestamp)
  return upcoming[0] ?? null
}

export function getChecklistCompletionPercent(
  completedKeys: string[],
  totalItems = INTERVIEW_CHECKLIST_ITEMS.length
): number {
  if (totalItems <= 0) return 0
  const clamped = Math.min(completedKeys.length, totalItems)
  return Math.round((clamped / totalItems) * 100)
}

/**
 * Counts upcoming scheduled interviews whose preparation checklist has fewer than
 * all required items completed.
 */
export function getPendingPreparationCount(
  upcoming: ScheduledInterview[],
  checklists: InterviewChecklistRecord[],
  totalItems = INTERVIEW_CHECKLIST_ITEMS.length
): number {
  if (upcoming.length === 0) return 0
  const byAppId = new Map(
    checklists.map((record) => [record.applicationId, record.completedKeys.length])
  )

  return upcoming.filter((interview) => {
    const completed = byAppId.get(interview.application.id) ?? 0
    return completed < totalItems
  }).length
}

export function getPracticedQuestionsCount(records: QuestionPracticeRecord[]): number {
  return records.filter((rec) => rec.status === "Practiced").length
}

export function getNeedsImprovementQuestionsCount(
  records: QuestionPracticeRecord[]
): number {
  return records.filter((rec) => rec.status === "Needs Improvement").length
}

export function getPracticeCompletionPercentage(
  totalQuestions: number,
  records: QuestionPracticeRecord[]
): number {
  if (totalQuestions <= 0) return 0
  const practiced = getPracticedQuestionsCount(records)
  return Math.round((practiced / totalQuestions) * 100)
}
