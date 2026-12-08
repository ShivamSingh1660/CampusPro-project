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
