import type { Application } from "@/features/applications/types/application"
import {
  COMPANY_PREP_CHECKLIST_ITEMS,
  type CompanyCatalogProfile,
  type CompanyDirectoryItem,
  type UserCompanyPrepRecord,
} from "@/features/companies/types/company"
import type { Job } from "@/features/jobs/types/job"

export interface CompanyApplicationsCount {
  companyId: string
  companyName: string
  totalApplications: number
  latestStatus: Application["status"]
}

export interface CompanyAnalyticsSummary {
  hasRecordedData: boolean
  totalCompaniesInCatalog: number
  companiesExploredCount: number
  companiesBookmarkedCount: number
  companiesPreparingCount: number
  companiesReadyCount: number
  averageChecklistCompletionPercent: number | null
  applicationsByCompany: CompanyApplicationsCount[]
  recentPreparedCompanies: Array<{
    companyId: string
    companyName: string
    status: UserCompanyPrepRecord["status"]
    checklistPercent: number
    updatedAt: string
  }>
}

/**
 * Derives public company profiles directly from the Jobs catalog
 * without duplicating job or company tables in storage.
 */
export function buildCompanyCatalogFromJobs(jobs: Job[]): CompanyCatalogProfile[] {
  const byCompanyId = new Map<string, Job[]>()
  for (const job of jobs) {
    const existing = byCompanyId.get(job.companyId) ?? []
    existing.push(job)
    byCompanyId.set(job.companyId, existing)
  }

  const profiles: CompanyCatalogProfile[] = []
  for (const [companyId, companyJobs] of byCompanyId.entries()) {
    const first = companyJobs[0]
    const roles = Array.from(new Set(companyJobs.map((j) => j.title)))
    const skills = Array.from(new Set(companyJobs.flatMap((j) => j.skills)))
    const locations = Array.from(new Set(companyJobs.map((j) => j.location)))

    profiles.push({
      companyId,
      companyName: first.companyName,
      companyLogo: first.companyLogo,
      industry: first.companyInfo.industry,
      size: first.companyInfo.size,
      website: first.companyInfo.website,
      about: first.companyInfo.about,
      commonRoles: roles,
      requiredSkills: skills,
      locations,
      activeJobs: companyJobs.filter((j) => j.isActive),
      isCatalogVerified: true,
      // Demo Jobs catalog does not carry verified official selection rounds
      verifiedSelectionProcess: null,
      verifiedInterviewRounds: null,
    })
  }

  return profiles.sort((a, b) => a.companyName.localeCompare(b.companyName))
}

export function getCompanyChecklistCompletionPercent(
  completedKeys: string[],
  totalItems = COMPANY_PREP_CHECKLIST_ITEMS.length
): number {
  if (totalItems <= 0) return 0
  const clamped = Math.min(completedKeys.length, totalItems)
  return Math.round((clamped / totalItems) * 100)
}

export function filterCompanyDirectory(
  items: CompanyDirectoryItem[],
  filters: {
    search: string
    industry: string
    view: "all" | "bookmarked" | "preparing" | "applied"
  }
): CompanyDirectoryItem[] {
  const query = filters.search.trim().toLowerCase()
  return items.filter((item) => {
    if (filters.view === "bookmarked" && !item.userPrep.bookmarked) return false
    if (
      filters.view === "preparing" &&
      item.userPrep.status !== "Preparing" &&
      item.userPrep.status !== "Ready" &&
      item.userPrep.checklistCompletedKeys.length === 0
    ) {
      return false
    }
    if (filters.view === "applied" && item.applicationsCount === 0) return false

    if (filters.industry !== "All" && item.company.industry !== filters.industry) {
      return false
    }

    if (query) {
      const match =
        item.company.companyName.toLowerCase().includes(query) ||
        item.company.industry.toLowerCase().includes(query) ||
        item.company.commonRoles.some((r) => r.toLowerCase().includes(query)) ||
        item.company.requiredSkills.some((s) => s.toLowerCase().includes(query))
      if (!match) return false
    }

    return true
  })
}

export function computeCompanyAnalyticsSummary(params: {
  companies: CompanyCatalogProfile[]
  prepRecords: UserCompanyPrepRecord[]
  applications: Application[]
  jobs: Job[]
}): CompanyAnalyticsSummary {
  const companyNameById = new Map(
    params.companies.map((c) => [c.companyId, c.companyName])
  )
  const jobById = new Map(params.jobs.map((j) => [j.id, j]))

  const exploredRecords = params.prepRecords.filter(
    (r) =>
      r.explored ||
      r.bookmarked ||
      r.status !== "Not Started" ||
      r.checklistCompletedKeys.length > 0 ||
      r.notes.length > 0 ||
      r.userSelectionNotes.trim().length > 0
  )

  const companiesExploredCount = exploredRecords.length
  const companiesBookmarkedCount = params.prepRecords.filter(
    (r) => r.bookmarked
  ).length
  const companiesPreparingCount = params.prepRecords.filter(
    (r) =>
      r.status === "Preparing" ||
      (r.status === "Not Started" && r.checklistCompletedKeys.length > 0)
  ).length
  const companiesReadyCount = params.prepRecords.filter(
    (r) => r.status === "Ready"
  ).length

  const checklistRecords = params.prepRecords.filter(
    (r) => r.checklistCompletedKeys.length > 0 || r.status !== "Not Started"
  )
  const averageChecklistCompletionPercent =
    checklistRecords.length > 0
      ? Math.round(
          checklistRecords.reduce(
            (sum, rec) =>
              sum + getCompanyChecklistCompletionPercent(rec.checklistCompletedKeys),
            0
          ) / checklistRecords.length
        )
      : null

  const appsMap = new Map<
    string,
    { companyId: string; companyName: string; apps: Application[] }
  >()
  for (const app of params.applications) {
    const job = jobById.get(app.jobId)
    if (!job) continue
    const entry = appsMap.get(job.companyId) ?? {
      companyId: job.companyId,
      companyName: job.companyName,
      apps: [],
    }
    entry.apps.push(app)
    appsMap.set(job.companyId, entry)
  }

  const applicationsByCompany: CompanyApplicationsCount[] = Array.from(
    appsMap.values()
  )
    .map((entry) => {
      const sorted = [...entry.apps].sort(
        (a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt)
      )
      return {
        companyId: entry.companyId,
        companyName: entry.companyName,
        totalApplications: entry.apps.length,
        latestStatus: sorted[0].status,
      }
    })
    .sort((a, b) => b.totalApplications - a.totalApplications)

  const recentPreparedCompanies = [...exploredRecords]
    .filter((r) => Date.parse(r.updatedAt) > 0)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 6)
    .map((r) => ({
      companyId: r.companyId,
      companyName: companyNameById.get(r.companyId) ?? r.companyId,
      status: r.status,
      checklistPercent: getCompanyChecklistCompletionPercent(
        r.checklistCompletedKeys
      ),
      updatedAt: r.updatedAt,
    }))

  const hasRecordedData =
    companiesExploredCount > 0 ||
    companiesBookmarkedCount > 0 ||
    applicationsByCompany.length > 0

  return {
    hasRecordedData,
    totalCompaniesInCatalog: params.companies.length,
    companiesExploredCount,
    companiesBookmarkedCount,
    companiesPreparingCount,
    companiesReadyCount,
    averageChecklistCompletionPercent,
    applicationsByCompany,
    recentPreparedCompanies,
  }
}
