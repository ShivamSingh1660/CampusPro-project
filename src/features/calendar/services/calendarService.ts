import { aptitudeProgressRepository } from "@/features/analytics/services/aptitudeProgressRepository"
import { applicationService } from "@/features/applications/services/applicationService"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import {
  reminderRepository,
  type ReminderRepository,
} from "@/features/calendar/services/reminderRepository"
import {
  studySessionRepository,
  type StudySessionRepository,
} from "@/features/calendar/services/studySessionRepository"
import type {
  CalendarAgendaBuckets,
  CalendarReminderRecord,
  CreateReminderInput,
  CreateStudySessionInput,
  StudySessionRecord,
  UnifiedCalendarEvent,
  UpdateReminderInput,
  UpdateStudySessionInput,
} from "@/features/calendar/types/calendar"
import {
  buildUnifiedCalendarEvents,
  computeCalendarAgendaBuckets,
} from "@/features/calendar/utils/calendarCalculations"
import { interviewChecklistRepository } from "@/features/interviews/services/interviewChecklistRepository"
import type { InterviewChecklistRecord } from "@/features/interviews/types/interview"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import { testSessionRepository } from "@/features/mock-tests/services/testSessionRepository"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class CalendarService {
  private readonly studyRepo: StudySessionRepository
  private readonly reminderRepo: ReminderRepository

  constructor(
    studyRepo: StudySessionRepository,
    reminderRepo: ReminderRepository
  ) {
    this.studyRepo = studyRepo
    this.reminderRepo = reminderRepo
  }

  async loadCalendarWorkspace(
    userId = getCurrentUserContext().id,
    nowMs = Date.now()
  ): Promise<{
    events: UnifiedCalendarEvent[]
    agenda: CalendarAgendaBuckets
    studySessions: StudySessionRecord[]
    reminders: CalendarReminderRecord[]
    trackedApplications: TrackedApplication[]
    checklists: InterviewChecklistRecord[]
  }> {
    const [
      jobs,
      applications,
      studySessions,
      reminders,
      aptitudeSessions,
      activeMockTest,
      checklists,
    ] = await Promise.all([
      jobRepository.getAll(),
      applicationService.getUserApplications(userId),
      this.studyRepo.getAllByUser(userId),
      this.reminderRepo.getAllByUser(userId),
      aptitudeProgressRepository.getAllByUser(userId),
      testSessionRepository.getActiveSession(userId),
      interviewChecklistRepository.getAllByUser(userId),
    ])

    const jobById = new Map(jobs.map((j) => [j.id, j]))
    const trackedApplications: TrackedApplication[] = applications.map(
      (application) => ({
        application,
        job: jobById.get(application.jobId) ?? null,
      })
    )

    const events = buildUnifiedCalendarEvents({
      trackedApplications,
      applications,
      jobs,
      studySessions,
      reminders,
      aptitudeSessions,
      activeMockTest,
      nowMs,
    })

    const agenda = computeCalendarAgendaBuckets(events, nowMs)

    return {
      events,
      agenda,
      studySessions,
      reminders,
      trackedApplications,
      checklists,
    }
  }

  async getDashboardSummary(
    userId = getCurrentUserContext().id,
    nowMs = Date.now()
  ): Promise<CalendarAgendaBuckets> {
    const workspace = await this.loadCalendarWorkspace(userId, nowMs)
    return workspace.agenda
  }

  async createStudySession(
    input: CreateStudySessionInput,
    userId = getCurrentUserContext().id
  ): Promise<StudySessionRecord> {
    return this.studyRepo.create(input, userId)
  }

  async updateStudySession(
    sessionId: string,
    patch: UpdateStudySessionInput,
    userId = getCurrentUserContext().id
  ): Promise<StudySessionRecord | null> {
    return this.studyRepo.update(sessionId, patch, userId)
  }

  async deleteStudySession(
    sessionId: string,
    userId = getCurrentUserContext().id
  ): Promise<boolean> {
    return this.studyRepo.delete(sessionId, userId)
  }

  async createReminder(
    input: CreateReminderInput,
    userId = getCurrentUserContext().id
  ): Promise<CalendarReminderRecord> {
    return this.reminderRepo.create(input, userId)
  }

  async updateReminder(
    reminderId: string,
    patch: UpdateReminderInput,
    userId = getCurrentUserContext().id
  ): Promise<CalendarReminderRecord | null> {
    return this.reminderRepo.update(reminderId, patch, userId)
  }

  async deleteReminder(
    reminderId: string,
    userId = getCurrentUserContext().id
  ): Promise<boolean> {
    return this.reminderRepo.delete(reminderId, userId)
  }
}

export const calendarService = new CalendarService(
  studySessionRepository,
  reminderRepository
)
