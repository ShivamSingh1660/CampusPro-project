"use client"

import * as React from "react"
import { toast } from "sonner"
import type {
  AptitudeSessionRecord,
  MockTestDifficulty,
} from "@/features/analytics/types/analytics"
import { mockTestService } from "@/features/mock-tests/services/mockTestService"
import type {
  ActiveMockTestSession,
  MockTestCategoryDefinition,
  MockTestCategoryId,
  MockTestQuestion,
  StartMockTestConfig,
} from "@/features/mock-tests/types/mockTest"
import {
  computeMockTestAnalyticsSummary,
  getRemainingSeconds,
} from "@/features/mock-tests/utils/mockTestCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export type MockTestStage = "lobby" | "instructions" | "testing" | "result"

export function useMockTestsWorkspace() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [categories, setCategories] = React.useState<MockTestCategoryDefinition[]>([])
  const [history, setHistory] = React.useState<AptitudeSessionRecord[]>([])
  const [activeSession, setActiveSession] =
    React.useState<ActiveMockTestSession | null>(null)
  const [activeQuestions, setActiveQuestions] = React.useState<MockTestQuestion[]>([])
  const [remainingSeconds, setRemainingSeconds] = React.useState<number>(0)
  const [stage, setStage] = React.useState<MockTestStage>("lobby")
  const [resultView, setResultView] = React.useState<{
    result: AptitudeSessionRecord
    questions: MockTestQuestion[]
  } | null>(null)
  const [pendingConfig, setPendingConfig] = React.useState<StartMockTestConfig>({
    category: "Mixed Placement Assessment",
    difficulty: "Mixed",
    questionCount: 10,
    durationMinutes: 15,
  })
  const [availableForConfig, setAvailableForConfig] = React.useState<number>(20)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const submitLockRef = React.useRef(false)

  const refreshHistoryAndCategories = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      setUserId(currentUser.id)
      const [cats, hist, active] = await Promise.all([
        mockTestService.getCategories(),
        mockTestService.getTestHistory(currentUser.id),
        mockTestService.getActiveSessionWithQuestions(currentUser.id),
      ])
      setCategories(cats)
      setHistory(hist)
      if (active) {
        setActiveSession(active.session)
        setActiveQuestions(active.questions)
        setRemainingSeconds(getRemainingSeconds(active.session.expiresAtMs))
      } else {
        setActiveSession(null)
        setActiveQuestions([])
      }
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Mock Tests center."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let activeFlag = true

    async function init() {
      try {
        const currentUser = getCurrentUserContext()
        const [cats, hist, active] = await Promise.all([
          mockTestService.getCategories(),
          mockTestService.getTestHistory(currentUser.id),
          mockTestService.getActiveSessionWithQuestions(currentUser.id),
        ])
        if (!activeFlag) return
        setUserId(currentUser.id)
        setCategories(cats)
        setHistory(hist)

        if (active) {
          const secs = getRemainingSeconds(active.session.expiresAtMs)
          setActiveSession(active.session)
          setActiveQuestions(active.questions)
          setRemainingSeconds(secs)
          // Automatically resume into testing view if time remains, or auto-submit if expired
          if (secs > 0 && !active.session.submitted) {
            setStage("testing")
          }
        }
        setError(null)
      } catch (err) {
        if (!activeFlag) return
        setError(
          err instanceof Error ? err.message : "Failed to load Mock Tests center."
        )
      } finally {
        if (activeFlag) setIsLoading(false)
      }
    }

    void init()
    return () => {
      activeFlag = false
    }
  }, [])

  React.useEffect(() => {
    const unsub = domainEvents.subscribe("mockTest:submitted", () => {
      void refreshHistoryAndCategories()
    })
    return () => unsub()
  }, [refreshHistoryAndCategories])

  // Keep available question count synced with category & difficulty selection
  React.useEffect(() => {
    let active = true
    void mockTestService
      .getAvailableQuestions(pendingConfig.category, pendingConfig.difficulty)
      .then((pool) => {
        if (!active) return
        setAvailableForConfig(pool.length)
        setPendingConfig((prev) => {
          if (pool.length === 0) return prev
          const clamped = Math.min(prev.questionCount, pool.length)
          return clamped !== prev.questionCount
            ? { ...prev, questionCount: clamped }
            : prev
        })
      })
    return () => {
      active = false
    }
  }, [pendingConfig.category, pendingConfig.difficulty])

  const submitTest = React.useCallback(
    async (reason: "manual" | "timeout" = "manual") => {
      if (submitLockRef.current) return
      submitLockRef.current = true
      setIsSubmitting(true)
      try {
        const recorded = await mockTestService.submitActiveSession(userId)
        const review = await mockTestService.getResultReview(recorded.id, userId)
        setActiveSession(null)
        setActiveQuestions([])
        setRemainingSeconds(0)
        if (review) {
          setResultView(review)
        }
        setStage("result")
        await refreshHistoryAndCategories()

        toast.success(
          reason === "timeout"
            ? "Time expired — assessment auto-submitted"
            : "Assessment submitted!",
          {
            description: `Score: ${recorded.correct}/${recorded.totalQuestions} (${recorded.accuracy}% accuracy)`,
          }
        )
      } catch (err) {
        toast.error("Could not submit assessment", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        submitLockRef.current = false
        setIsSubmitting(false)
      }
    },
    [refreshHistoryAndCategories, userId]
  )

  // Countdown timer driven strictly by persisted expiresAtMs timestamp
  React.useEffect(() => {
    if (!activeSession || activeSession.submitted) return

    const checkRemaining = () => {
      const secs = getRemainingSeconds(activeSession.expiresAtMs)
      setRemainingSeconds(secs)
      if (secs <= 0 && !submitLockRef.current) {
        void submitTest("timeout")
      }
    }

    checkRemaining()
    const interval = setInterval(checkRemaining, 1000)
    return () => clearInterval(interval)
  }, [activeSession, submitTest])

  const analyticsSummary = React.useMemo(
    () => computeMockTestAnalyticsSummary(history),
    [history]
  )

  const updateConfig = React.useCallback(
    <K extends keyof StartMockTestConfig>(
      key: K,
      value: StartMockTestConfig[K]
    ) => {
      setPendingConfig((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const selectCategory = React.useCallback(
    (categoryId: MockTestCategoryId, supportedDifficulties: MockTestDifficulty[]) => {
      const nextDiff = supportedDifficulties.includes(pendingConfig.difficulty)
        ? pendingConfig.difficulty
        : supportedDifficulties[0] ?? "Mixed"
      setPendingConfig((prev) => ({
        ...prev,
        category: categoryId,
        difficulty: nextDiff,
      }))
    },
    [pendingConfig.difficulty]
  )

  const startAssessment = React.useCallback(async () => {
    try {
      const { session, questions } = await mockTestService.startTest(
        pendingConfig,
        userId
      )
      setActiveSession(session)
      setActiveQuestions(questions)
      setRemainingSeconds(getRemainingSeconds(session.expiresAtMs))
      setResultView(null)
      setStage("testing")
    } catch (err) {
      toast.error("Cannot start assessment", {
        description: err instanceof Error ? err.message : "Please check configuration.",
      })
    }
  }, [pendingConfig, userId])

  const persistSessionUpdate = React.useCallback(
    (updater: (prev: ActiveMockTestSession) => ActiveMockTestSession) => {
      setActiveSession((prev) => {
        if (!prev || prev.submitted) return prev
        const next = updater(prev)
        void mockTestService.updateActiveSession(next)
        return next
      })
    },
    []
  )

  const selectAnswer = React.useCallback(
    (questionId: number, optionIndex: number) => {
      persistSessionUpdate((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: optionIndex,
        },
      }))
    },
    [persistSessionUpdate]
  )

  const clearAnswer = React.useCallback(
    (questionId: number) => {
      persistSessionUpdate((prev) => {
        const nextAnswers = { ...prev.answers }
        delete nextAnswers[questionId]
        return {
          ...prev,
          answers: nextAnswers,
        }
      })
    },
    [persistSessionUpdate]
  )

  const toggleMarkForReview = React.useCallback(
    (questionId: number) => {
      persistSessionUpdate((prev) => {
        const exists = prev.markedForReview.includes(questionId)
        return {
          ...prev,
          markedForReview: exists
            ? prev.markedForReview.filter((id) => id !== questionId)
            : [...prev.markedForReview, questionId],
        }
      })
    },
    [persistSessionUpdate]
  )

  const goToQuestion = React.useCallback(
    (index: number) => {
      persistSessionUpdate((prev) => ({
        ...prev,
        currentIndex: Math.max(0, Math.min(prev.questionIds.length - 1, index)),
      }))
    },
    [persistSessionUpdate]
  )

  const abandonActiveTest = React.useCallback(async () => {
    await mockTestService.abandonActiveSession(userId)
    setActiveSession(null)
    setActiveQuestions([])
    setRemainingSeconds(0)
    setStage("lobby")
    toast.info("Active test session discarded")
  }, [userId])

  const openHistoryResult = React.useCallback(
    async (sessionId: string) => {
      try {
        const review = await mockTestService.getResultReview(sessionId, userId)
        if (!review) {
          toast.error("Test result could not be found.")
          return
        }
        setResultView(review)
        setStage("result")
      } catch (err) {
        toast.error("Failed to open result", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [userId]
  )

  return {
    categories,
    history,
    analyticsSummary,
    activeSession,
    activeQuestions,
    remainingSeconds,
    stage,
    resultView,
    pendingConfig,
    availableForConfig,
    isLoading,
    isSubmitting,
    error,
    setStage,
    updateConfig,
    selectCategory,
    startAssessment,
    selectAnswer,
    clearAnswer,
    toggleMarkForReview,
    goToQuestion,
    submitTest,
    abandonActiveTest,
    openHistoryResult,
    refresh: refreshHistoryAndCategories,
  }
}
