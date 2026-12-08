import { applicationService } from "@/features/applications/services/applicationService"
import type { Application, ApplicationStatus } from "@/features/applications/types/application"
import { groupApplicationsByStatus } from "@/features/applications/utils/applicationCalculations"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import type { EmploymentType, Job, WorkMode } from "@/features/jobs/types/job"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export type ApplicationSortOption = "newest" | "oldest" | "recently_updated"
export type ApplicationViewMode = "pipeline" | "list"

export interface TrackedApplication {
  application: Application
  job: Job | null
}

export interface ApplicationFilterState {
  search: string
  status: "All" | ApplicationStatus
  employmentType: "All" | EmploymentType
  workMode: "All" | WorkMode
  sortBy: ApplicationSortOption
}

export const DEFAULT_APPLICATION_FILTERS: ApplicationFilterState = {
  search: "",
  status: "All",
  employmentType: "All",
  workMode: "All",
  sortBy: "newest",
}

export function filterAndSortTrackedApplications(
  items: TrackedApplication[],
  filters: ApplicationFilterState
): TrackedApplication[] {
  const query = filters.search.trim().toLowerCase()

  const filtered = items.filter(({ application, job }) => {
    if (query) {
      const title = job?.title.toLowerCase() ?? ""
      const company = job?.companyName.toLowerCase() ?? ""
      if (!title.includes(query) && !company.includes(query)) {
        return false
      }
    }

    if (filters.status !== "All" && application.status !== filters.status) {
      return false
    }

    if (
      filters.employmentType !== "All" &&
      job?.employmentType !== filters.employmentType
    ) {
      return false
    }

    if (filters.workMode !== "All" && job?.workMode !== filters.workMode) {
      return false
    }

    return true
  })

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === "oldest") {
      return Date.parse(a.application.appliedAt) - Date.parse(b.application.appliedAt)
    }
    if (filters.sortBy === "recently_updated") {
      return (
        Date.parse(b.application.lastUpdatedAt) - Date.parse(a.application.lastUpdatedAt)
      )
    }
    return Date.parse(b.application.appliedAt) - Date.parse(a.application.appliedAt)
  })
}

export function groupTrackedApplicationsByStatus(
  items: TrackedApplication[]
): Record<ApplicationStatus, TrackedApplication[]> {
  const byAppId = new Map(items.map((item) => [item.application.id, item]))
  const groupedApps = groupApplicationsByStatus(items.map((item) => item.application))

  const result = {} as Record<ApplicationStatus, TrackedApplication[]>
  for (const status of Object.keys(groupedApps) as ApplicationStatus[]) {
    result[status] = groupedApps[status]
      .map((app) => byAppId.get(app.id))
      .filter((entry): entry is TrackedApplication => Boolean(entry))
  }
  return result
}

export const applicationTrackerService = {
  async loadTrackerWorkspace(userId = getCurrentUserContext().id): Promise<{
    applications: Application[]
    jobs: Job[]
    tracked: TrackedApplication[]
  }> {
    const [applications, jobs] = await Promise.all([
      applicationService.getUserApplications(userId),
      jobRepository.getAll(),
    ])

    const jobsById = new Map(jobs.map((job) => [job.id, job]))
    const tracked: TrackedApplication[] = applications.map((application) => ({
      application,
      job: jobsById.get(application.jobId) ?? null,
    }))

    return { applications, jobs, tracked }
  },
}
