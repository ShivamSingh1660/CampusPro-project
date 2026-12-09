"use client"

import * as React from "react"
import { toast } from "sonner"
import type {
  PreparationProgressRecord,
  PreparationTopicStatus,
} from "@/features/analytics/types/analytics"
import {
  PREPARATION_SUBJECTS,
  PREPARATION_TOPICS,
  type PreparationSubject,
  type PreparationTopic,
} from "@/features/preparation/data/preparationSyllabus"
import {
  preparationService,
  type UpdateTopicProgressParams,
} from "@/features/preparation/services/preparationService"
import {
  findProgressRecordForTopic,
  getOverallPreparationSummary,
  getRecentPreparationActivity,
  getRecommendedTopicsForSkills,
  getSubjectPreparationSummary,
  getTopicsNeedingRevision,
} from "@/features/preparation/utils/preparationCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  getCurrentUserContext,
  type StudentProfileContext,
} from "@/shared/services/user/currentUser"

export function usePreparationHub() {
  const [userContext, setUserContext] = React.useState<StudentProfileContext>(() =>
    getCurrentUserContext()
  )
  const [records, setRecords] = React.useState<PreparationProgressRecord[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      setUserContext(currentUser)
      const userRecords = await preparationService.getUserProgress(currentUser.id)
      setRecords(userRecords)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load preparation progress."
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
        const userRecords = await preparationService.getUserProgress(currentUser.id)
        if (!active) return
        setUserContext(currentUser)
        setRecords(userRecords)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load preparation progress."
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
    const unsubPrep = domainEvents.subscribe("preparation:changed", () => {
      void refresh()
    })
    const unsubProfile = domainEvents.subscribe("profile:changed", () => {
      setUserContext(getCurrentUserContext())
    })
    return () => {
      unsubPrep()
      unsubProfile()
    }
  }, [refresh])

  const overallSummary = React.useMemo(
    () =>
      getOverallPreparationSummary(
        PREPARATION_SUBJECTS,
        PREPARATION_TOPICS,
        records
      ),
    [records]
  )

  const subjectSummaries = React.useMemo(() => {
    const map = new Map<string, ReturnType<typeof getSubjectPreparationSummary>>()
    for (const subj of PREPARATION_SUBJECTS) {
      map.set(subj.id, getSubjectPreparationSummary(subj, PREPARATION_TOPICS, records))
    }
    return map
  }, [records])

  const revisionList = React.useMemo(
    () => getTopicsNeedingRevision(PREPARATION_TOPICS, records),
    [records]
  )

  const recentActivity = React.useMemo(
    () => getRecentPreparationActivity(records, 6),
    [records]
  )

  const recommendedForSkills = React.useMemo(
    () => getRecommendedTopicsForSkills(PREPARATION_TOPICS, userContext.skills),
    [userContext.skills]
  )

  const saveTopicProgress = React.useCallback(
    async (params: UpdateTopicProgressParams) => {
      setIsSaving(true)
      try {
        await preparationService.saveTopicProgress(params, userContext.id)
        await refresh()
        toast.success(`Updated "${params.topic.name}"`, {
          description: "Progress and notes saved across Analytics & Dashboard.",
        })
        return true
      } catch (err) {
        toast.error("Could not save topic progress", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userContext.id]
  )

  const toggleRevision = React.useCallback(
    async (topic: PreparationTopic, subject: PreparationSubject) => {
      try {
        const updated = await preparationService.toggleTopicRevision(
          topic,
          subject,
          records,
          userContext.id
        )
        await refresh()
        toast.success(
          updated.markedForRevision
            ? `Marked "${topic.name}" for revision`
            : `Removed "${topic.name}" from revision list`
        )
      } catch (err) {
        toast.error("Could not update revision flag", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [records, refresh, userContext.id]
  )

  const quickSetStatus = React.useCallback(
    async (
      topic: PreparationTopic,
      subject: PreparationSubject,
      status: PreparationTopicStatus
    ) => {
      const existing = findProgressRecordForTopic(topic, records)
      const nextPercent =
        status === "completed"
          ? 100
          : status === "not_started"
          ? 0
          : existing && existing.progressPercent > 0 && existing.progressPercent < 100
          ? existing.progressPercent
          : 50

      await saveTopicProgress({
        topic,
        subject,
        status,
        progressPercent: nextPercent,
        markedForRevision: existing?.markedForRevision,
        notes: existing?.notes,
        revisionNotes: existing?.revisionNotes,
      })
    },
    [records, saveTopicProgress]
  )

  const toggleTopicBookmark = React.useCallback(
    async (
      topic: PreparationTopic,
      subject: PreparationSubject,
      nextBookmarked: boolean
    ) => {
      try {
        await preparationService.setTopicBookmarked(
          topic,
          subject,
          nextBookmarked,
          userContext.id
        )
        await refresh()
        toast.success(
          nextBookmarked
            ? `Saved "${topic.name}" to Bookmarks`
            : `Removed "${topic.name}" from Bookmarks`
        )
      } catch (err) {
        toast.error("Could not update topic bookmark", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [refresh, userContext.id]
  )

  return {
    userContext,
    subjects: PREPARATION_SUBJECTS,
    topics: PREPARATION_TOPICS,
    records,
    overallSummary,
    subjectSummaries,
    revisionList,
    recentActivity,
    recommendedForSkills,
    isLoading,
    isSaving,
    error,
    refresh,
    saveTopicProgress,
    toggleRevision,
    quickSetStatus,
    toggleTopicBookmark,
  }
}
