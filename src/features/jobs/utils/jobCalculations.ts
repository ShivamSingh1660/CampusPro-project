import type { EmploymentType, Job, SavedJob, WorkMode } from "@/features/jobs/types/job"

export function getTotalActiveOpportunities(jobs: Job[]): number {
  return jobs.filter((job) => job.isActive).length
}

export function getTotalSavedJobs(savedJobs: SavedJob[], jobs?: Job[]): number {
  if (!jobs) return savedJobs.length
  const activeJobIds = new Set(jobs.filter((j) => j.isActive).map((j) => j.id))
  return savedJobs.filter((saved) => activeJobIds.has(saved.jobId)).length
}

export function getJobsByEmploymentType(
  jobs: Job[]
): Record<EmploymentType, number> {
  const counts: Record<EmploymentType, number> = {
    "Full-time": 0,
    Internship: 0,
  }

  for (const job of jobs) {
    if (!job.isActive) continue
    counts[job.employmentType] = (counts[job.employmentType] ?? 0) + 1
  }

  return counts
}

export function getJobsByWorkMode(jobs: Job[]): Record<WorkMode, number> {
  const counts: Record<WorkMode, number> = {
    Remote: 0,
    Hybrid: 0,
    "On-site": 0,
  }

  for (const job of jobs) {
    if (!job.isActive) continue
    counts[job.workMode] = (counts[job.workMode] ?? 0) + 1
  }

  return counts
}

export function getUniqueLocations(jobs: Job[]): string[] {
  const set = new Set<string>()
  for (const job of jobs) {
    if (job.isActive && job.location.trim()) {
      set.add(job.location.trim())
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function getUniqueSkills(jobs: Job[]): string[] {
  const set = new Set<string>()
  for (const job of jobs) {
    if (!job.isActive) continue
    for (const skill of job.skills) {
      if (skill.trim()) set.add(skill.trim())
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}

/**
 * Computes normalized skill overlap (0 to 100) between a job's required skills
 * and the current student's profile skills.
 */
export function calculateSkillMatchScore(
  jobSkills: string[],
  studentSkills: string[]
): { score: number; matchedSkills: string[] } {
  if (jobSkills.length === 0 || studentSkills.length === 0) {
    return { score: 0, matchedSkills: [] }
  }

  const normalizedStudent = new Set(studentSkills.map((s) => s.trim().toLowerCase()))
  const matchedSkills = jobSkills.filter((skill) =>
    normalizedStudent.has(skill.trim().toLowerCase())
  )

  const score = Math.round((matchedSkills.length / jobSkills.length) * 100)
  return { score, matchedSkills }
}

export interface ProfileMatchCriteria {
  skills: string[]
  desiredRoles?: string[]
  preferredLocations?: string[]
  preferredWorkModes?: WorkMode[]
  preferredEmploymentTypes?: EmploymentType[]
}

export interface JobRelevanceResult {
  score: number
  matchedSkills: string[]
  matchedReasons: string[]
}

/**
 * Computes job relevance (0–100) from shared user profile data:
 * - Skills overlap: up to 55 pts
 * - Desired role alignment: up to 20 pts
 * - Preferred work mode: 10 pts
 * - Preferred location (or Remote match): 10 pts
 * - Preferred employment type: 5 pts
 */
export function calculateJobRelevanceScore(
  job: Job,
  criteria: ProfileMatchCriteria
): JobRelevanceResult {
  const matchedReasons: string[] = []
  const { matchedSkills } = calculateSkillMatchScore(job.skills, criteria.skills)

  let score = 0
  if (job.skills.length > 0 && matchedSkills.length > 0) {
    score += Math.round((matchedSkills.length / job.skills.length) * 55)
    matchedReasons.push(`${matchedSkills.length} skill match`)
  }

  const desiredRoles = (criteria.desiredRoles ?? [])
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
  if (desiredRoles.length > 0) {
    const titleLower = job.title.toLowerCase()
    const descLower = job.description.toLowerCase()
    const roleMatch = desiredRoles.some((role) => {
      if (titleLower.includes(role)) return true
      const tokens = role.split(/\s+/).filter((t) => t.length >= 3)
      return (
        tokens.length > 0 &&
        tokens.some((token) => titleLower.includes(token) || descLower.includes(token))
      )
    })
    if (roleMatch) {
      score += 20
      matchedReasons.push("Desired role")
    }
  }

  const preferredWorkModes = criteria.preferredWorkModes ?? []
  if (preferredWorkModes.includes(job.workMode)) {
    score += 10
    matchedReasons.push(job.workMode)
  }

  const preferredLocations = (criteria.preferredLocations ?? [])
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean)
  if (preferredLocations.length > 0) {
    const jobLoc = job.location.trim().toLowerCase()
    const locMatch = preferredLocations.some(
      (loc) =>
        jobLoc.includes(loc) ||
        loc.includes(jobLoc) ||
        (loc === "remote" && job.workMode === "Remote")
    )
    if (locMatch) {
      score += 10
      matchedReasons.push("Preferred location")
    }
  }

  const preferredTypes = criteria.preferredEmploymentTypes ?? []
  if (preferredTypes.includes(job.employmentType)) {
    score += 5
  }

  return {
    score: Math.min(100, score),
    matchedSkills,
    matchedReasons,
  }
}
