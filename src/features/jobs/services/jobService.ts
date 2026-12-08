import type { Application } from "@/features/applications/types/application"
import { applicationService } from "@/features/applications/services/applicationService"
import {
  getApplicationCountByStatus,
  getInterviewCount,
  getOfferRate,
  getRecentApplicationCount,
  getRecentApplications,
  getRecentlyUpdatedApplications,
  getRejectionRate,
  getTotalApplications,
} from "@/features/applications/utils/applicationCalculations"
import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import { interviewChecklistRepository } from "@/features/interviews/services/interviewChecklistRepository"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import type { ScheduledInterview } from "@/features/interviews/types/interview"
import {
  deriveScheduledInterviews,
  getCompletedInterviewsCount,
  getInterviewsThisWeekCount,
  getNextUpInterview,
  getPendingPreparationCount,
  getPracticeCompletionPercentage,
  getPracticedQuestionsCount,
  getUpcomingInterviewsCount,
} from "@/features/interviews/utils/interviewCalculations"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import { recentlyViewedRepository } from "@/features/jobs/services/recentlyViewedRepository"
import { savedJobRepository } from "@/features/jobs/services/savedJobRepository"
import type { Job, JobFilterState, SavedJob } from "@/features/jobs/types/job"
import {
  calculateJobRelevanceScore,
  getJobsByEmploymentType,
  getJobsByWorkMode,
  getTotalActiveOpportunities,
  getTotalSavedJobs,
  type ProfileMatchCriteria,
} from "@/features/jobs/utils/jobCalculations"
import { profileRepository } from "@/features/profile/services/profileRepository"
import { calculateProfileCompletion } from "@/features/profile/utils/profileCalculations"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"
import { getAnnualizedSalary } from "@/shared/utils/formatters"

export interface DashboardJobsSummary {
  totalActiveOpportunities: number
  savedJobsCount: number
  totalApplicationsCount: number
  recentApplicationsCount: number
  interviewCount: number
  upcomingInterviewsCount: number
  interviewsThisWeekCount: number
  completedInterviewsCount: number
  pendingInterviewPrepCount: number
  nextInterview: ScheduledInterview | null
  practicedQuestionsCount: number
  interviewPrepCompletionPercent: number
  profileCompletionPercentage: number
  profileName: string
  offerRate: number
  rejectionRate: number
  recentUpdatesCount: number
  applicationCountByStatus: ReturnType<typeof getApplicationCountByStatus>
  recentlyViewedOpportunities: Job[]
  recentApplications: Application[]
  recentApplicationUpdates: Application[]
}

function matchesSalaryFilter(job: Job, filter: JobFilterState["salaryRange"]): boolean {
  if (filter === "all") return true

  if (filter === "stipend-25k-plus") {
    return job.employmentType === "Internship" && job.salaryMax >= 25000
  }

  const { minAnnual, maxAnnual } = getAnnualizedSalary(
    job.salaryMin,
    job.salaryMax,
    job.employmentType
  )

  if (filter === "0-6lpa") {
    return minAnnual <= 600000
  }
  if (filter === "6-12lpa") {
    return maxAnnual >= 600000 && minAnnual <= 1200000
  }
  if (filter === "12lpa-plus") {
    return maxAnnual >= 1200000
  }
  return true
}

export function filterAndSortJobs(
  jobs: Job[],
  filters: JobFilterState,
  savedJobIds: Set<string>,
  studentProfileOrSkills: string[] | ProfileMatchCriteria
): Job[] {
  const matchCriteria: ProfileMatchCriteria = Array.isArray(studentProfileOrSkills)
    ? { skills: studentProfileOrSkills }
    : studentProfileOrSkills
  const query = filters.search.trim().toLowerCase()

  const filtered = jobs.filter((job) => {
    if (!job.isActive) return false

    if (filters.onlySaved && !savedJobIds.has(job.id)) {
      return false
    }

    if (query) {
      const matchesQuery =
        job.title.toLowerCase().includes(query) ||
        job.companyName.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.skills.some((skill) => skill.toLowerCase().includes(query))
      if (!matchesQuery) return false
    }

    if (
      filters.employmentType !== "All" &&
      job.employmentType !== filters.employmentType
    ) {
      return false
    }

    if (filters.workMode !== "All" && job.workMode !== filters.workMode) {
      return false
    }

    if (filters.experience !== "All" && job.experience !== filters.experience) {
      return false
    }

    if (filters.location !== "All" && job.location !== filters.location) {
      return false
    }

    if (!matchesSalaryFilter(job, filters.salaryRange)) {
      return false
    }

    if (filters.skills.length > 0) {
      const normalizedJobSkills = new Set(job.skills.map((s) => s.toLowerCase()))
      const hasAllSelectedSkills = filters.skills.every((selected) =>
        normalizedJobSkills.has(selected.toLowerCase())
      )
      if (!hasAllSelectedSkills) return false
    }

    return true
  })

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === "salary") {
      const aSal = getAnnualizedSalary(a.salaryMin, a.salaryMax, a.employmentType).maxAnnual
      const bSal = getAnnualizedSalary(b.salaryMin, b.salaryMax, b.employmentType).maxAnnual
      if (bSal !== aSal) return bSal - aSal
      return Date.parse(b.postedAt) - Date.parse(a.postedAt)
    }

    if (filters.sortBy === "relevance") {
      const aMatch = calculateJobRelevanceScore(a, matchCriteria).score
      const bMatch = calculateJobRelevanceScore(b, matchCriteria).score
      if (bMatch !== aMatch) return bMatch - aMatch
      return Date.parse(b.postedAt) - Date.parse(a.postedAt)
    }

    // Default: "latest"
    return Date.parse(b.postedAt) - Date.parse(a.postedAt)
  })
}

export const jobService = {
  async getJobsWorkspaceData(userId = getCurrentUserContext().id): Promise<{
    jobs: Job[]
    savedJobs: SavedJob[]
    applications: Application[]
  }> {
    const [jobs, savedJobs, applications] = await Promise.all([
      jobRepository.getActive(),
      savedJobRepository.getAllByUser(userId),
      applicationService.getUserApplications(userId),
    ])

    return { jobs, savedJobs, applications }
  },

  async getJobDetails(jobId: string, userId = getCurrentUserContext().id): Promise<{
    job: Job | null
    isSaved: boolean
    application: Application | null
  }> {
    const [job, isSaved, applications] = await Promise.all([
      jobRepository.getById(jobId),
      savedJobRepository.isSaved(jobId, userId),
      applicationService.getUserApplications(userId),
    ])

    const application = applications.find((app) => app.jobId === jobId) ?? null
    return { job, isSaved, application }
  },

  async toggleSaveJob(
    jobId: string,
    userId = getCurrentUserContext().id
  ): Promise<{ isSaved: boolean; savedJob: SavedJob | null }> {
    return savedJobRepository.toggle(jobId, userId)
  },

  async recordJobView(jobId: string, userId = getCurrentUserContext().id): Promise<void> {
    await recentlyViewedRepository.recordView(jobId, userId)
  },

  /**
   * Cross-module integration bridge for Dashboard & Application Tracker consumers.
   */
  async getDashboardIntegrationSummary(
    userId = getCurrentUserContext().id
  ): Promise<DashboardJobsSummary> {
    const [
      allJobs,
      savedJobs,
      applications,
      recentlyViewed,
      practiceRecords,
      checklists,
      userProfile,
    ] = await Promise.all([
      jobRepository.getAll(),
      savedJobRepository.getAllByUser(userId),
      applicationService.getUserApplications(userId),
      recentlyViewedRepository.getByUser(userId, 4),
      interviewPracticeRepository.getAllByUser(userId),
      interviewChecklistRepository.getAllByUser(userId),
      profileRepository.getByUserId(userId),
    ])
    const profileCompletion = calculateProfileCompletion(userProfile)

    const jobs = allJobs.filter((job) => job.isActive)
    const allJobsById = new Map(allJobs.map((job) => [job.id, job]))
    const jobsById = new Map(jobs.map((job) => [job.id, job]))
    const recentlyViewedOpportunities = recentlyViewed
      .map((item) => jobsById.get(item.jobId))
      .filter((job): job is Job => Boolean(job))

    const trackedForInterviews = applications.map((application) => ({
      application,
      job: allJobsById.get(application.jobId) ?? null,
    }))
    const derivedInterviews = deriveScheduledInterviews(trackedForInterviews)
    const nowMs = Date.now()

    const recentApplications = getRecentApplications(applications, 5)
    const recentApplicationsCount = getRecentApplicationCount(applications, 7)
    const recentApplicationUpdates = getRecentlyUpdatedApplications(applications, 5)
    const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000
    const recentUpdatesCount = applications.filter(
      (app) => Date.parse(app.lastUpdatedAt) >= sevenDaysAgo
    ).length

    return {
      totalActiveOpportunities: getTotalActiveOpportunities(jobs),
      savedJobsCount: getTotalSavedJobs(savedJobs, jobs),
      totalApplicationsCount: getTotalApplications(applications),
      recentApplicationsCount,
      interviewCount: getInterviewCount(applications),
      upcomingInterviewsCount: getUpcomingInterviewsCount(
        derivedInterviews.scheduled,
        nowMs
      ),
      interviewsThisWeekCount: getInterviewsThisWeekCount(
        derivedInterviews.scheduled,
        nowMs
      ),
      completedInterviewsCount: getCompletedInterviewsCount(
        derivedInterviews.scheduled,
        nowMs
      ),
      pendingInterviewPrepCount: getPendingPreparationCount(
        derivedInterviews.upcoming,
        checklists
      ),
      nextInterview: getNextUpInterview(derivedInterviews.scheduled, nowMs),
      practicedQuestionsCount: getPracticedQuestionsCount(practiceRecords),
      interviewPrepCompletionPercent: getPracticeCompletionPercentage(
        INTERVIEW_PREP_QUESTIONS.length,
        practiceRecords
      ),
      profileCompletionPercentage: profileCompletion.percentage,
      profileName: userProfile.personalInfo.fullName,
      offerRate: getOfferRate(applications, { excludeWithdrawn: true }),
      rejectionRate: getRejectionRate(applications, { excludeWithdrawn: true }),
      recentUpdatesCount,
      applicationCountByStatus: getApplicationCountByStatus(applications),
      recentlyViewedOpportunities,
      recentApplications,
      recentApplicationUpdates,
    }
  },

  getCatalogBreakdown(jobs: Job[]) {
    return {
      totalActive: getTotalActiveOpportunities(jobs),
      byEmploymentType: getJobsByEmploymentType(jobs),
      byWorkMode: getJobsByWorkMode(jobs),
    }
  },
}
