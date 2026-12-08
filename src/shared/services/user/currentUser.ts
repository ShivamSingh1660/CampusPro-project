import type { EmploymentType, WorkMode } from "@/features/jobs/types/job"
import {
  DEFAULT_DEMO_USER_ID,
  localProfileRepository,
} from "@/features/profile/services/profileRepository"
import type { User } from "@/lib/api/auth"

/**
 * Current user and student profile context abstraction.
 * Reads directly from the single shared UserProfile source of truth in
 * LocalProfileRepository (STORAGE_KEYS.USER_PROFILE_CONTEXT), so Profile edits,
 * Jobs relevance, Applications, Interviews, and Dashboard stay unified.
 */
export interface StudentProfileContext extends User {
  skills: string[]
  preferredRole?: string
  preferredLocation?: string
  desiredRoles: string[]
  preferredLocations: string[]
  preferredWorkModes: WorkMode[]
  preferredEmploymentTypes: EmploymentType[]
  isDemo: boolean
}

export function getCurrentUserContext(): StudentProfileContext {
  const profile = localProfileRepository.readSync(DEFAULT_DEMO_USER_ID)
  const skillNames = profile.skills.map((s) => s.name)

  return {
    id: profile.userId,
    name: profile.personalInfo.fullName,
    email: profile.personalInfo.email,
    phone: profile.personalInfo.phone || undefined,
    setupCompleted: true,
    skills: skillNames,
    preferredRole: profile.careerPreferences.desiredRoles[0],
    preferredLocation: profile.careerPreferences.preferredLocations[0],
    desiredRoles: profile.careerPreferences.desiredRoles,
    preferredLocations: profile.careerPreferences.preferredLocations,
    preferredWorkModes: profile.careerPreferences.workModes,
    preferredEmploymentTypes: profile.careerPreferences.employmentTypes,
    isDemo: true,
  }
}

export async function saveStudentSkillsContext(skills: string[]): Promise<void> {
  const current = localProfileRepository.readSync(DEFAULT_DEMO_USER_ID)
  const cleanNames = Array.from(
    new Set(skills.map((s) => s.trim()).filter((s) => s.length > 0))
  )
  const existingByName = new Map(
    current.skills.map((s) => [s.name.toLowerCase(), s])
  )

  const nextSkills = cleanNames.map((name, idx) => {
    const existing = existingByName.get(name.toLowerCase())
    if (existing) return existing
    return {
      id: `sk_${Date.now().toString(36)}_${idx}`,
      name,
      category: "Technical" as const,
      proficiency: "Intermediate" as const,
    }
  })

  await localProfileRepository.update(DEFAULT_DEMO_USER_ID, { skills: nextSkills })
}
