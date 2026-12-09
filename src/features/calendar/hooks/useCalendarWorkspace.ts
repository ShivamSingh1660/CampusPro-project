"use client"

import * as React from "react"
import { toast } from "sonner"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { UpdateApplicationInput } from "@/features/applications/types/application"
import { calendarService } from "@/features/calendar/services/calendarService"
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
import { toLocalDateKey } from "@/features/calendar/utils/dateUtils"
import { interviewService } from "@/features/interviews/services/interviewService"
import type { InterviewChecklistRecord } from "@/features/interviews/types/interview"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

const EMPTY_AGENDA: CalendarAgendaBuckets = {
  todayKey: toLocalDateKey(new Date()),
  tomorrowKey: toLocalDateKey(new Date(Date.now() + 86400000)),
  todayEvents: [],
  tomorrowEvents: [],
  next7DaysEvents: [],
  overdueEvents: [],
  nextUpcomingEvent: null,
  todaysStudySessions: [],
  upcomingInterviews: [],
}

export function useCalendarWorkspace() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [events, setEvents] = React.useState<UnifiedCalendarEvent[]>([])
  const [agenda, setAgenda] = React.useState<CalendarAgendaBuckets>(EMPTY_AGENDA)
  const [studySessions, setStudySessions] = React.useState<StudySessionRecord[]>([])
  const [reminders, setReminders] = React.useState<CalendarReminderRecord[]>([])
  const [trackedApplications, setTrackedApplications] = React.useState<
    TrackedApplication[]
  >([])
  const [checklists, setChecklists] = React.useState<InterviewChecklistRecord[]>([])
  const [snapshotNowMs, setSnapshotNowMs] = React.useState<number>(() => Date.now())
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const now = Date.now()
      const data = await calendarService.loadCalendarWorkspace(currentUser.id, now)
      setUserId(currentUser.id)
      setEvents(data.events)
      setAgenda(data.agenda)
      setStudySessions(data.studySessions)
      setReminders(data.reminders)
      setTrackedApplications(data.trackedApplications)
      setChecklists(data.checklists)
      setSnapshotNowMs(now)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Unified Calendar."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function init() {
      try {
        const currentUser = getCurrentUserContext()
        const now = Date.now()
        const data = await calendarService.loadCalendarWorkspace(currentUser.id, now)
        if (!active) return
        setUserId(currentUser.id)
        setEvents(data.events)
        setAgenda(data.agenda)
        setStudySessions(data.studySessions)
        setReminders(data.reminders)
        setTrackedApplications(data.trackedApplications)
        setChecklists(data.checklists)
        setSnapshotNowMs(now)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Unified Calendar."
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    const unsubs = [
      domainEvents.subscribe("studySessions:changed", () => void refresh()),
      domainEvents.subscribe("reminders:changed", () => void refresh()),
      domainEvents.subscribe("applications:changed", () => void refresh()),
      domainEvents.subscribe("interviews:checklistChanged", () => void refresh()),
      domainEvents.subscribe("mockTest:submitted", () => void refresh()),
      domainEvents.subscribe("mockTest:sessionChanged", () => void refresh()),
    ]
    return () => {
      unsubs.forEach((u) => u())
    }
  }, [refresh])

  const createStudySession = React.useCallback(
    async (input: CreateStudySessionInput) => {
      setIsSaving(true)
      try {
        await calendarService.createStudySession(input, userId)
        await refresh()
        toast.success("Study session scheduled")
        return true
      } catch (err) {
        toast.error("Could not schedule study session", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const updateStudySession = React.useCallback(
    async (sessionId: string, patch: UpdateStudySessionInput) => {
      setIsSaving(true)
      try {
        await calendarService.updateStudySession(sessionId, patch, userId)
        await refresh()
        toast.success("Study session updated")
        return true
      } catch (err) {
        toast.error("Could not update study session", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const deleteStudySession = React.useCallback(
    async (sessionId: string) => {
      setIsSaving(true)
      try {
        await calendarService.deleteStudySession(sessionId, userId)
        await refresh()
        toast.success("Study session deleted")
        return true
      } catch (err) {
        toast.error("Could not delete study session", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const createReminder = React.useCallback(
    async (input: CreateReminderInput) => {
      setIsSaving(true)
      try {
        await calendarService.createReminder(input, userId)
        await refresh()
        toast.success("Reminder created")
        return true
      } catch (err) {
        toast.error("Could not create reminder", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const updateReminder = React.useCallback(
    async (reminderId: string, patch: UpdateReminderInput) => {
      setIsSaving(true)
      try {
        await calendarService.updateReminder(reminderId, patch, userId)
        await refresh()
        toast.success("Reminder updated")
        return true
      } catch (err) {
        toast.error("Could not update reminder", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const deleteReminder = React.useCallback(
    async (reminderId: string) => {
      setIsSaving(true)
      try {
        await calendarService.deleteReminder(reminderId, userId)
        await refresh()
        toast.success("Reminder deleted")
        return true
      } catch (err) {
        toast.error("Could not delete reminder", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const updateInterview = React.useCallback(
    async (applicationId: string, patch: UpdateApplicationInput) => {
      setIsSaving(true)
      try {
        const updated = await interviewService.updateScheduledInterview(
          applicationId,
          patch,
          userId
        )
        if (!updated) {
          toast.error("Application record not found")
          return false
        }
        await refresh()
        toast.success("Interview schedule updated", {
          description: "Synchronized across Applications, Interviews, and Calendar.",
        })
        return true
      } catch (err) {
        toast.error("Could not update interview", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const toggleInterviewChecklist = React.useCallback(
    async (applicationId: string, itemKey: string) => {
      try {
        await interviewService.toggleChecklistItem(applicationId, itemKey, userId)
        await refresh()
      } catch (err) {
        toast.error("Could not update checklist", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [refresh, userId]
  )

  return {
    events,
    agenda,
    studySessions,
    reminders,
    trackedApplications,
    checklists,
    snapshotNowMs,
    isLoading,
    isSaving,
    error,
    createStudySession,
    updateStudySession,
    deleteStudySession,
    createReminder,
    updateReminder,
    deleteReminder,
    updateInterview,
    toggleInterviewChecklist,
    refresh,
  }
}
