import type { Application, ApplicationStatus } from "@/features/applications/types/application"

export const PIPELINE_STATUSES: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Interview",
  "Offer",
]

export const OUTCOME_STATUSES: ApplicationStatus[] = ["Rejected", "Withdrawn"]

export const ALL_APPLICATION_STATUSES: ApplicationStatus[] = [
  ...PIPELINE_STATUSES,
  ...OUTCOME_STATUSES,
]

export function getTotalApplications(applications: Application[]): number {
  return applications.length
}

export function getApplicationCountByStatus(
  applications: Application[]
): Record<ApplicationStatus, number> {
  const counts: Record<ApplicationStatus, number> = {
    Applied: 0,
    "Under Review": 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
    Withdrawn: 0,
  }

  for (const app of applications) {
    counts[app.status] = (counts[app.status] ?? 0) + 1
  }

  return counts
}

export function getInterviewCount(applications: Application[]): number {
  return getApplicationCountByStatus(applications).Interview
}

/**
 * Business rule: Withdrawn applications are excluded from the denominator by default
 * so Offer Rate reflects active/completed outcomes: Offers / Non-Withdrawn Applications * 100.
 * Safely returns 0 when denominator is 0.
 */
export function getOfferRate(
  applications: Application[],
  options: { excludeWithdrawn?: boolean } = { excludeWithdrawn: true }
): number {
  const excludeWithdrawn = options.excludeWithdrawn ?? true
  const eligible = excludeWithdrawn
    ? applications.filter((app) => app.status !== "Withdrawn")
    : applications

  if (eligible.length === 0) return 0
  const offers = eligible.filter((app) => app.status === "Offer").length
  return Math.round((offers / eligible.length) * 1000) / 10
}

/**
 * Business rule: Withdrawn applications are excluded from the denominator by default
 * so Rejection Rate reflects active/completed outcomes: Rejected / Non-Withdrawn Applications * 100.
 * Safely returns 0 when denominator is 0.
 */
export function getRejectionRate(
  applications: Application[],
  options: { excludeWithdrawn?: boolean } = { excludeWithdrawn: true }
): number {
  const excludeWithdrawn = options.excludeWithdrawn ?? true
  const eligible = excludeWithdrawn
    ? applications.filter((app) => app.status !== "Withdrawn")
    : applications

  if (eligible.length === 0) return 0
  const rejected = eligible.filter((app) => app.status === "Rejected").length
  return Math.round((rejected / eligible.length) * 1000) / 10
}

export function getRecentApplications(
  applications: Application[],
  limit = 5
): Application[] {
  return [...applications]
    .sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt))
    .slice(0, limit)
}

export function getRecentApplicationCount(
  applications: Application[],
  days = 7
): number {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  return applications.filter((app) => Date.parse(app.appliedAt) >= cutoff).length
}

export function getRecentlyUpdatedApplications(
  applications: Application[],
  limit = 5
): Application[] {
  return [...applications]
    .sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt))
    .slice(0, limit)
}

export function groupApplicationsByStatus(
  applications: Application[]
): Record<ApplicationStatus, Application[]> {
  const grouped: Record<ApplicationStatus, Application[]> = {
    Applied: [],
    "Under Review": [],
    Interview: [],
    Offer: [],
    Rejected: [],
    Withdrawn: [],
  }

  for (const app of applications) {
    grouped[app.status].push(app)
  }

  return grouped
}
