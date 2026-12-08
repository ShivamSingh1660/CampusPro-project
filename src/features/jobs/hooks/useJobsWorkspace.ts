"use client"

import * as React from "react"
import { toast } from "sonner"
import type { Application } from "@/features/applications/types/application"
import { applicationService } from "@/features/applications/services/applicationService"
import {
  getApplicationCountByStatus,
  getTotalApplications,
} from "@/features/applications/utils/applicationCalculations"
import { filterAndSortJobs, jobService } from "@/features/jobs/services/jobService"
import {
  DEFAULT_JOB_FILTERS,
  type Job,
  type JobFilterState,
  type SavedJob,
} from "@/features/jobs/types/job"
import {
  getJobsByEmploymentType,
  getJobsByWorkMode,
  getTotalActiveOpportunities,
  getTotalSavedJobs,
  getUniqueLocations,
  getUniqueSkills,
} from "@/features/jobs/utils/jobCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  getCurrentUserContext,
  type StudentProfileContext,
} from "@/shared/services/user/currentUser"

export function useJobsWorkspace() {
  const [userContext, setUserContext] = React.useState<StudentProfileContext>(() =>
    getCurrentUserContext()
  )
  const [jobs, setJobs] = React.useState<Job[]>([])
  const [savedJobs, setSavedJobs] = React.useState<SavedJob[]>([])
  const [applications, setApplications] = React.useState<Application[]>([])
  const [filters, setFilters] = React.useState<JobFilterState>(DEFAULT_JOB_FILTERS)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [applyingJobId, setApplyingJobId] = React.useState<string | null>(null)

  const reload = React.useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const currentUser = getCurrentUserContext()
      setUserContext(currentUser)
      const data = await jobService.getJobsWorkspaceData(currentUser.id)
      setJobs(data.jobs)
      setSavedJobs(data.savedJobs)
      setApplications(data.applications)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load jobs and applications."
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function initWorkspace() {
      try {
        const currentUser = getCurrentUserContext()
        const data = await jobService.getJobsWorkspaceData(currentUser.id)
        if (!active) return
        setUserContext(currentUser)
        setJobs(data.jobs)
        setSavedJobs(data.savedJobs)
        setApplications(data.applications)
        setError(null)
      } catch (err) {
        if (!active) return
        const message =
          err instanceof Error ? err.message : "Failed to load jobs and applications."
        setError(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void initWorkspace()
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    const syncApplications = async () => {
      try {
        const currentUser = getCurrentUserContext()
        const updatedApps = await applicationService.getUserApplications(currentUser.id)
        setApplications(updatedApps)
      } catch {
        // Keep existing UI state if background sync fails
      }
    }

    const syncSaved = async () => {
      try {
        const currentUser = getCurrentUserContext()
        const data = await jobService.getJobsWorkspaceData(currentUser.id)
        setSavedJobs(data.savedJobs)
      } catch {
        // Keep existing UI state if background sync fails
      }
    }

    const unsubApps = domainEvents.subscribe("applications:changed", () => {
      void syncApplications()
    })
    const unsubSaved = domainEvents.subscribe("savedJobs:changed", () => {
      void syncSaved()
    })
    const unsubProfile = domainEvents.subscribe("profile:changed", () => {
      setUserContext(getCurrentUserContext())
    })

    return () => {
      unsubApps()
      unsubSaved()
      unsubProfile()
    }
  }, [])

  const savedJobIdSet = React.useMemo(
    () => new Set(savedJobs.map((item) => item.jobId)),
    [savedJobs]
  )

  const applicationsByJobId = React.useMemo(() => {
    const map = new Map<string, Application>()
    for (const app of applications) {
      map.set(app.jobId, app)
    }
    return map
  }, [applications])

  const filteredJobs = React.useMemo(
    () =>
      filterAndSortJobs(jobs, filters, savedJobIdSet, {
        skills: userContext.skills,
        desiredRoles: userContext.desiredRoles,
        preferredLocations: userContext.preferredLocations,
        preferredWorkModes: userContext.preferredWorkModes,
        preferredEmploymentTypes: userContext.preferredEmploymentTypes,
      }),
    [jobs, filters, savedJobIdSet, userContext]
  )

  const availableLocations = React.useMemo(() => getUniqueLocations(jobs), [jobs])
  const availableSkills = React.useMemo(() => getUniqueSkills(jobs), [jobs])

  const metrics = React.useMemo(() => {
    return {
      totalOpportunities: getTotalActiveOpportunities(jobs),
      savedCount: getTotalSavedJobs(savedJobs, jobs),
      totalApplications: getTotalApplications(applications),
      byEmploymentType: getJobsByEmploymentType(jobs),
      byWorkMode: getJobsByWorkMode(jobs),
      applicationsByStatus: getApplicationCountByStatus(applications),
    }
  }, [jobs, savedJobs, applications])

  const activeFilterCount = React.useMemo(() => {
    let count = 0
    if (filters.search.trim()) count++
    if (filters.employmentType !== "All") count++
    if (filters.workMode !== "All") count++
    if (filters.experience !== "All") count++
    if (filters.location !== "All") count++
    if (filters.salaryRange !== "all") count++
    if (filters.onlySaved) count++
    count += filters.skills.length
    return count
  }, [filters])

  const updateFilter = React.useCallback(
    <K extends keyof JobFilterState>(key: K, value: JobFilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const toggleSkillFilter = React.useCallback((skill: string) => {
    setFilters((prev) => {
      const exists = prev.skills.includes(skill)
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter((item) => item !== skill)
          : [...prev.skills, skill],
      }
    })
  }, [])

  const clearFilters = React.useCallback(() => {
    setFilters(DEFAULT_JOB_FILTERS)
  }, [])

  const toggleSave = React.useCallback(
    async (job: Job) => {
      try {
        const result = await jobService.toggleSaveJob(job.id, userContext.id)
        const data = await jobService.getJobsWorkspaceData(userContext.id)
        setSavedJobs(data.savedJobs)
        if (result.isSaved) {
          toast.success(`Saved "${job.title}"`, {
            description: `${job.companyName} added to your saved opportunities.`,
          })
        } else {
          toast.info(`Removed "${job.title}" from saved jobs`)
        }
      } catch (err) {
        toast.error("Could not update saved job", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [userContext.id]
  )

  const applyToJob = React.useCallback(
    async (job: Job) => {
      if (applicationsByJobId.has(job.id)) {
        toast.info("Already applied", {
          description: `You already have a recorded application for ${job.title} at ${job.companyName}.`,
        })
        return
      }

      setApplyingJobId(job.id)
      try {
        const result = await applicationService.applyToJob(job.id, "", userContext.id)
        const updatedApps = await applicationService.getUserApplications(userContext.id)
        setApplications(updatedApps)

        if (result.duplicate) {
          toast.info("Duplicate application prevented", {
            description: result.message,
          })
          return
        }

        toast.success(`Applied to ${job.title}`, {
          description:
            "Recorded locally in CampusPro (demo mode — not an external company submission).",
        })
      } catch (err) {
        toast.error("Application could not be recorded", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setApplyingJobId(null)
      }
    },
    [applicationsByJobId, userContext.id]
  )

  return {
    userContext,
    jobs,
    filteredJobs,
    savedJobIdSet,
    applicationsByJobId,
    filters,
    activeFilterCount,
    availableLocations,
    availableSkills,
    metrics,
    isLoading,
    error,
    applyingJobId,
    reload,
    updateFilter,
    toggleSkillFilter,
    clearFilters,
    toggleSave,
    applyToJob,
  }
}
