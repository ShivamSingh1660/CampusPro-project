import type { EmploymentType } from "@/features/jobs/types/job"

export function createStableId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`
  }
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${timestamp}_${random}`
}

/**
 * Normalizes compensation to an annual INR figure for consistent sorting & filtering
 * across Full-time (LPA) and Internship (monthly stipend) roles.
 */
export function getAnnualizedSalary(
  salaryMin: number,
  salaryMax: number,
  employmentType: EmploymentType
): { minAnnual: number; maxAnnual: number } {
  if (employmentType === "Internship") {
    return { minAnnual: salaryMin * 12, maxAnnual: salaryMax * 12 }
  }
  return { minAnnual: salaryMin, maxAnnual: salaryMax }
}

export function formatCompensation(
  salaryMin: number,
  salaryMax: number,
  currency: string,
  employmentType: EmploymentType
): string {
  if (currency === "INR") {
    if (employmentType === "Internship") {
      const minK = Math.round(salaryMin / 1000)
      const maxK = Math.round(salaryMax / 1000)
      return minK === maxK ? `₹${minK}K/mo` : `₹${minK}K–₹${maxK}K/mo`
    }
    const minLpa = +(salaryMin / 100000).toFixed(1)
    const maxLpa = +(salaryMax / 100000).toFixed(1)
    return minLpa === maxLpa ? `₹${minLpa} LPA` : `₹${minLpa}–₹${maxLpa} LPA`
  }

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })
  const suffix = employmentType === "Internship" ? "/mo" : "/yr"
  if (salaryMin === salaryMax) {
    return `${formatter.format(salaryMin)}${suffix}`
  }
  return `${formatter.format(salaryMin)} – ${formatter.format(salaryMax)}${suffix}`
}

export function formatRelativeDate(isoDate: string): string {
  const parsed = Date.parse(isoDate)
  if (Number.isNaN(parsed)) return "Recently"

  const diffMs = Date.now() - parsed
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return "Today"
  if (diffDays === 1) return "1 day ago"
  if (diffDays < 7) return `${diffDays} days ago`
  const weeks = Math.floor(diffDays / 7)
  if (weeks === 1) return "1 week ago"
  if (weeks < 5) return `${weeks} weeks ago`
  return new Date(parsed).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatCalendarDate(isoDate: string): string {
  const parsed = Date.parse(isoDate)
  if (Number.isNaN(parsed)) return "Open until filled"
  return new Date(parsed).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function getDaysUntilDeadline(deadlineIso: string): number | null {
  const parsed = Date.parse(deadlineIso)
  if (Number.isNaN(parsed)) return null
  return Math.ceil((parsed - Date.now()) / (1000 * 60 * 60 * 24))
}
