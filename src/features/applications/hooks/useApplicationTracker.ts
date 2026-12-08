"use client"

import * as React from "react"
import { toast } from "sonner"
import { applicationService } from "@/features/applications/services/applicationService"
import {
  applicationTrackerService,
  DEFAULT_APPLICATION_FILTERS,
  filterAndSortTrackedApplications,
  groupTrackedApplicationsByStatus,
  type ApplicationFilterState,
  type ApplicationViewMode,
  type TrackedApplication,
} from "@/features/applications/services/applicationTrackerService"
import type {
  Application,
  ApplicationStatus,
  InterviewDetails,
  UpdateApplicationInput,
} from "@/features/applications/types/application"
import {
  getApplicationCountByStatus,
  getInterviewCount,
  getOfferRate,
  getRecentApplicationCount,
  getRejectionRate,
  getTotalApplications,
} from "@/features/applications/utils/applicationCalculations"
import type { Job } from "@/features/jobs/types/job"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useApplicationTracker() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [applications, setApplications] = React.useState<Application[]>([])
  const [jobs, setJobs] = React.useState<Job[]>([])
  const [trackedItems, setTrackedItems] = React.useState<TrackedApplication[]>([])
  const [filters, setFilters] = React.useState<ApplicationFilterState>(
    DEFAULT_APPLICATION_FILTERS
  )
  const [viewMode, setViewMode] = React.useState<ApplicationViewMode>("pipeline")
  const [selectedApplicationId, setSelectedApplicationId] = React.useState<string | null>(
    null
  )
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)

  const refreshWorkspace = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      setUserId(currentUser.id)
      const data = await applicationTrackerService.loadTrackerWorkspace(currentUser.id)
      setApplications(data.applications)
      setJobs(data.jobs)
      setTrackedItems(data.tracked)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load application tracker."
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
        const data = await applicationTrackerService.loadTrackerWorkspace(currentUser.id)
        if (!active) return
        setUserId(currentUser.id)
        setApplications(data.applications)
        setJobs(data.jobs)
        setTrackedItems(data.tracked)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load application tracker."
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
    const unsub = domainEvents.subscribe("applications:changed", () => {
      void refreshWorkspace()
    })
    return () => unsub()
  }, [refreshWorkspace])

  const filteredItems = React.useMemo(
    () => filterAndSortTrackedApplications(trackedItems, filters),
    [trackedItems, filters]
  )

  const groupedByStatus = React.useMemo(
    () => groupTrackedApplicationsByStatus(filteredItems),
    [filteredItems]
  )

  const metrics = React.useMemo(() => {
    const byStatus = getApplicationCountByStatus(applications)
    return {
      total: getTotalApplications(applications),
      byStatus,
      interviews: getInterviewCount(applications),
      offerRate: getOfferRate(applications, { excludeWithdrawn: true }),
      rejectionRate: getRejectionRate(applications, { excludeWithdrawn: true }),
      recentCount: getRecentApplicationCount(applications, 7),
    }
  }, [applications])

  const selectedItem = React.useMemo(
    () =>
      selectedApplicationId
        ? trackedItems.find((item) => item.application.id === selectedApplicationId) ??
          null
        : null,
    [trackedItems, selectedApplicationId]
  )

  const appliedJobIds = React.useMemo(
    () => new Set(applications.map((app) => app.jobId)),
    [applications]
  )

  const activeFilterCount = React.useMemo(() => {
    let count = 0
    if (filters.search.trim()) count++
    if (filters.status !== "All") count++
    if (filters.employmentType !== "All") count++
    if (filters.workMode !== "All") count++
    return count
  }, [filters])

  const updateFilter = React.useCallback(
    <K extends keyof ApplicationFilterState>(key: K, value: ApplicationFilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const clearFilters = React.useCallback(() => {
    setFilters(DEFAULT_APPLICATION_FILTERS)
  }, [])

  const quickUpdateStatus = React.useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      setIsSaving(true)
      try {
        const updated = await applicationService.updateApplicationStatus(
          applicationId,
          status,
          undefined,
          userId
        )
        if (!updated) {
          toast.error("Application record not found")
          return
        }
        await refreshWorkspace()
        toast.success(`Status updated to ${status}`)
      } catch (err) {
        toast.error("Could not update status", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsSaving(false)
      }
    },
    [refreshWorkspace, userId]
  )

  const saveApplicationDetails = React.useCallback(
    async (applicationId: string, patch: UpdateApplicationInput) => {
      setIsSaving(true)
      try {
        const updated = await applicationService.updateApplication(
          applicationId,
          patch,
          userId
        )
        if (!updated) {
          toast.error("Application record not found")
          return false
        }
        await refreshWorkspace()
        toast.success("Application changes saved")
        return true
      } catch (err) {
        toast.error("Failed to save application changes", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refreshWorkspace, userId]
  )

  const deleteApplication = React.useCallback(
    async (applicationId: string) => {
      setIsSaving(true)
      try {
        const removed = await applicationService.deleteApplication(applicationId, userId)
        if (!removed) {
          toast.error("Application record not found")
          return false
        }
        if (selectedApplicationId === applicationId) {
          setSelectedApplicationId(null)
        }
        await refreshWorkspace()
        toast.success("Application removed from tracker")
        return true
      } catch (err) {
        toast.error("Failed to delete application", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refreshWorkspace, selectedApplicationId, userId]
  )

  const createManualApplication = React.useCallback(
    async (input: {
      jobId: string
      status?: ApplicationStatus
      notes?: string
      interviewDetails?: InterviewDetails
    }) => {
      setIsSaving(true)
      try {
        const result = await applicationService.createManualApplication(input, userId)
        if (result.duplicate) {
          toast.info("Duplicate application prevented", {
            description: result.message,
          })
          return false
        }
        await refreshWorkspace()
        toast.success("Application added to tracker", {
          description: "Stored locally in demo mode.",
        })
        return true
      } catch (err) {
        toast.error("Could not create application", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [refreshWorkspace, userId]
  )

  return {
    applications,
    jobs,
    trackedItems,
    filteredItems,
    groupedByStatus,
    metrics,
    filters,
    activeFilterCount,
    viewMode,
    selectedItem,
    appliedJobIds,
    isLoading,
    isSaving,
    error,
    setViewMode,
    setSelectedApplicationId,
    updateFilter,
    clearFilters,
    refreshWorkspace,
    quickUpdateStatus,
    saveApplicationDetails,
    deleteApplication,
    createManualApplication,
  }
}
