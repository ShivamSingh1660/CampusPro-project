"use client"

import * as React from "react"
import { toast } from "sonner"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { UpdateApplicationInput } from "@/features/applications/types/application"
import { interviewService } from "@/features/interviews/services/interviewService"
import type {
  InterviewChecklistRecord,
  InterviewPrepQuestion,
  PracticeStatus,
  QuestionPracticeRecord,
  ScheduledInterview,
} from "@/features/interviews/types/interview"
import {
  getCompletedInterviewsCount,
  getInterviewsThisWeekCount,
  getNeedsImprovementQuestionsCount,
  getNextUpInterview,
  getPendingPreparationCount,
  getPracticeCompletionPercentage,
  getPracticedQuestionsCount,
  getUpcomingInterviewsCount,
} from "@/features/interviews/utils/interviewCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useInterviewHub() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [questions, setQuestions] = React.useState<InterviewPrepQuestion[]>(() =>
    interviewService.getQuestionsCatalog()
  )
  const [practiceRecords, setPracticeRecords] = React.useState<QuestionPracticeRecord[]>(
    []
  )
  const [checklists, setChecklists] = React.useState<InterviewChecklistRecord[]>([])
  const [scheduled, setScheduled] = React.useState<ScheduledInterview[]>([])
  const [upcoming, setUpcoming] = React.useState<ScheduledInterview[]>([])
  const [completed, setCompleted] = React.useState<ScheduledInterview[]>([])
  const [awaitingSchedule, setAwaitingSchedule] = React.useState<TrackedApplication[]>([])
  const [snapshotNowMs, setSnapshotNowMs] = React.useState<number>(() => Date.now())
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      setUserId(currentUser.id)
      const data = await interviewService.getInterviewHubWorkspace(currentUser.id)
      setQuestions(data.questions)
      setPracticeRecords(data.practiceRecords)
      setChecklists(data.checklists)
      setScheduled(data.scheduled)
      setUpcoming(data.upcoming)
      setCompleted(data.completed)
      setAwaitingSchedule(data.awaitingSchedule)
      setSnapshotNowMs(Date.now())
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Interview Preparation Hub."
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
        const data = await interviewService.getInterviewHubWorkspace(currentUser.id)
        if (!active) return
        setUserId(currentUser.id)
        setQuestions(data.questions)
        setPracticeRecords(data.practiceRecords)
        setChecklists(data.checklists)
        setScheduled(data.scheduled)
        setUpcoming(data.upcoming)
        setCompleted(data.completed)
        setAwaitingSchedule(data.awaitingSchedule)
        setSnapshotNowMs(Date.now())
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Interview Preparation Hub."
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
    const unsubApps = domainEvents.subscribe("applications:changed", () => {
      void refresh()
    })
    const unsubPrac = domainEvents.subscribe("interviews:practiceChanged", () => {
      void refresh()
    })
    const unsubChk = domainEvents.subscribe("interviews:checklistChanged", () => {
      void refresh()
    })

    return () => {
      unsubApps()
      unsubPrac()
      unsubChk()
    }
  }, [refresh])

  const practiceByQuestionId = React.useMemo(() => {
    const map = new Map<string, QuestionPracticeRecord>()
    for (const rec of practiceRecords) {
      map.set(rec.questionId, rec)
    }
    return map
  }, [practiceRecords])

  const checklistByApplicationId = React.useMemo(() => {
    const map = new Map<string, InterviewChecklistRecord>()
    for (const rec of checklists) {
      map.set(rec.applicationId, rec)
    }
    return map
  }, [checklists])

  const metrics = React.useMemo(() => {
    return {
      upcomingCount: getUpcomingInterviewsCount(scheduled, snapshotNowMs),
      thisWeekCount: getInterviewsThisWeekCount(scheduled, snapshotNowMs),
      completedCount: getCompletedInterviewsCount(scheduled, snapshotNowMs),
      pendingPrepCount: getPendingPreparationCount(upcoming, checklists),
      nextUp: getNextUpInterview(scheduled, snapshotNowMs),
      practicedCount: getPracticedQuestionsCount(practiceRecords),
      needsImprovementCount: getNeedsImprovementQuestionsCount(practiceRecords),
      practiceCompletionPercent: getPracticeCompletionPercentage(
        questions.length,
        practiceRecords
      ),
    }
  }, [scheduled, upcoming, checklists, practiceRecords, questions.length, snapshotNowMs])

  const updateScheduledInterview = React.useCallback(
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
          description: "Synced with Application Tracker.",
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

  const saveQuestionPractice = React.useCallback(
    async (questionId: string, answer: string, status: PracticeStatus) => {
      setIsSaving(true)
      try {
        await interviewService.saveQuestionPractice(
          { questionId, answer, status },
          userId
        )
        await refresh()
        toast.success("Practice progress saved")
        return true
      } catch (err) {
        toast.error("Could not save practice progress", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const toggleChecklistItem = React.useCallback(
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

  const toggleQuestionBookmark = React.useCallback(
    async (questionId: string, bookmarked: boolean) => {
      try {
        await interviewService.setQuestionBookmarked(questionId, bookmarked, userId)
        await refresh()
        toast.success(
          bookmarked
            ? "Question saved to Bookmarks"
            : "Removed question from Bookmarks"
        )
      } catch (err) {
        toast.error("Could not update bookmark", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [refresh, userId]
  )

  return {
    questions,
    practiceByQuestionId,
    checklistByApplicationId,
    scheduled,
    upcoming,
    completed,
    awaitingSchedule,
    metrics,
    isLoading,
    isSaving,
    error,
    refresh,
    updateScheduledInterview,
    saveQuestionPractice,
    toggleChecklistItem,
    toggleQuestionBookmark,
  }
}
