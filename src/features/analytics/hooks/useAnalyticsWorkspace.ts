"use client"

import * as React from "react"
import { analyticsService } from "@/features/analytics/services/analyticsService"
import type { FullAnalyticsReport } from "@/features/analytics/utils/analyticsCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useAnalyticsWorkspace() {
  const [report, setReport] = React.useState<FullAnalyticsReport | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const user = getCurrentUserContext()
      const nextReport = await analyticsService.getAnalyticsReport(user.id)
      setReport(nextReport)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compute analytics."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function init() {
      try {
        const user = getCurrentUserContext()
        const nextReport = await analyticsService.getAnalyticsReport(user.id)
        if (!active) return
        setReport(nextReport)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to compute analytics."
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
      domainEvents.subscribe("applications:changed", () => void refresh()),
      domainEvents.subscribe("savedJobs:changed", () => void refresh()),
      domainEvents.subscribe("interviews:practiceChanged", () => void refresh()),
      domainEvents.subscribe("interviews:checklistChanged", () => void refresh()),
      domainEvents.subscribe("profile:changed", () => void refresh()),
      domainEvents.subscribe("coding:changed", () => void refresh()),
      domainEvents.subscribe("aptitude:changed", () => void refresh()),
      domainEvents.subscribe("preparation:changed", () => void refresh()),
      domainEvents.subscribe("mockTest:submitted", () => void refresh()),
      domainEvents.subscribe("communication:changed", () => void refresh()),
      domainEvents.subscribe("companies:changed", () => void refresh()),
    ]

    return () => {
      unsubs.forEach((unsub) => unsub())
    }
  }, [refresh])

  return {
    report,
    isLoading,
    error,
    refresh,
  }
}
