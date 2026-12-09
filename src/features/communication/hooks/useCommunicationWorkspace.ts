"use client"

import * as React from "react"
import { toast } from "sonner"
import { createEmptyWorkspace } from "@/features/communication/services/communicationRepository"
import { communicationService } from "@/features/communication/services/communicationService"
import type {
  CommunicationExerciseDefinition,
  CommunicationWorkspaceRecord,
  SelfIntroSections,
} from "@/features/communication/types/communication"
import { computeCommunicationAnalyticsSummary } from "@/features/communication/utils/communicationCalculations"
import type {
  InterviewPrepQuestion,
  PracticeStatus,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import type { UserProfile } from "@/features/profile/types/profile"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useCommunicationWorkspace() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [questions, setQuestions] = React.useState<InterviewPrepQuestion[]>(() =>
    communicationService.getQuestionsCatalog()
  )
  const [exercises, setExercises] = React.useState<CommunicationExerciseDefinition[]>(
    () => communicationService.getExercisesCatalog()
  )
  const [practiceRecords, setPracticeRecords] = React.useState<QuestionPracticeRecord[]>(
    []
  )
  const [workspace, setWorkspace] = React.useState<CommunicationWorkspaceRecord>(() =>
    createEmptyWorkspace(getCurrentUserContext().id)
  )
  const [profile, setProfile] = React.useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const data = await communicationService.loadWorkspace(currentUser.id)
      setUserId(currentUser.id)
      setQuestions(data.questions)
      setExercises(data.exercises)
      setPracticeRecords(data.practiceRecords)
      setWorkspace(data.workspace)
      setProfile(data.profile)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load HR & Communication workspace."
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
        const data = await communicationService.loadWorkspace(currentUser.id)
        if (!active) return
        setUserId(currentUser.id)
        setQuestions(data.questions)
        setExercises(data.exercises)
        setPracticeRecords(data.practiceRecords)
        setWorkspace(data.workspace)
        setProfile(data.profile)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load HR & Communication workspace."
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
    const unsubPrac = domainEvents.subscribe("interviews:practiceChanged", () => {
      void refresh()
    })
    const unsubComm = domainEvents.subscribe("communication:changed", () => {
      void refresh()
    })
    const unsubProfile = domainEvents.subscribe("profile:changed", () => {
      void refresh()
    })
    return () => {
      unsubPrac()
      unsubComm()
      unsubProfile()
    }
  }, [refresh])

  const practiceByQuestionId = React.useMemo(() => {
    const map = new Map<string, QuestionPracticeRecord>()
    for (const rec of practiceRecords) {
      map.set(rec.questionId, rec)
    }
    return map
  }, [practiceRecords])

  const progress = React.useMemo(
    () =>
      computeCommunicationAnalyticsSummary({
        practiceRecords,
        workspace,
        catalog: questions,
      }),
    [practiceRecords, workspace, questions]
  )

  const saveQuestionPractice = React.useCallback(
    async (
      questionId: string,
      answer: string,
      status: PracticeStatus,
      toastMessage = "Answer and practice status saved"
    ) => {
      setIsSaving(true)
      try {
        await communicationService.saveQuestionPractice(
          { questionId, answer, status },
          userId
        )
        await refresh()
        toast.success(toastMessage, {
          description: "Synchronized with Interview Preparation Hub.",
        })
        return true
      } catch (err) {
        toast.error("Could not save answer", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const saveSelfIntroduction = React.useCallback(
    async (sections: SelfIntroSections) => {
      setIsSaving(true)
      try {
        await communicationService.saveSelfIntroduction(sections, userId)
        await refresh()
        toast.success("Self-introduction saved")
        return true
      } catch (err) {
        toast.error("Could not save self-introduction", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const syncSelfIntroToHrQuestion = React.useCallback(
    async (assembledText: string) => {
      if (!assembledText.trim()) {
        toast.error("Write at least one section before syncing to HR Q&A.")
        return false
      }
      setIsSaving(true)
      try {
        await communicationService.syncSelfIntroToHrQuestion(assembledText, userId)
        await refresh()
        toast.success("Synced to 'Tell me about yourself.' draft")
        return true
      } catch (err) {
        toast.error("Could not sync introduction", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const saveExercise = React.useCallback(
    async (exerciseId: string, responseDraft: string, completed: boolean) => {
      setIsSaving(true)
      try {
        await communicationService.saveExercise(
          { exerciseId, responseDraft, completed },
          userId
        )
        await refresh()
        toast.success(
          completed ? "Exercise marked completed" : "Exercise draft saved"
        )
        return true
      } catch (err) {
        toast.error("Could not save exercise", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const toggleQuestionBookmark = React.useCallback(
    async (questionId: string, bookmarked: boolean) => {
      try {
        await communicationService.setQuestionBookmarked(
          questionId,
          bookmarked,
          userId
        )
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
    exercises,
    workspace,
    profile,
    practiceByQuestionId,
    progress,
    isLoading,
    isSaving,
    error,
    saveQuestionPractice,
    saveSelfIntroduction,
    syncSelfIntroToHrQuestion,
    saveExercise,
    toggleQuestionBookmark,
    refresh,
  }
}
