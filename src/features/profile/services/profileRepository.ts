import type { EmploymentType, WorkMode } from "@/features/jobs/types/job"
import type {
  OtherProfileLink,
  ProfileSkill,
  SkillCategory,
  SkillProficiency,
  UpdateProfileInput,
  UserProfile,
} from "@/features/profile/types/profile"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface ProfileRepository {
  getByUserId(userId: string): Promise<UserProfile>
  save(profile: UserProfile): Promise<UserProfile>
  update(userId: string, patch: UpdateProfileInput): Promise<UserProfile>
}

export const DEFAULT_DEMO_USER_ID = "123"
const PROFILE_STORAGE_VERSION = 1

const VALID_CATEGORIES: ReadonlySet<SkillCategory> = new Set([
  "Technical",
  "Language",
  "Framework & Tool",
  "Soft Skill",
])

const VALID_PROFICIENCIES: ReadonlySet<SkillProficiency> = new Set([
  "Beginner",
  "Intermediate",
  "Advanced",
])

const VALID_WORK_MODES: ReadonlySet<WorkMode> = new Set([
  "Remote",
  "Hybrid",
  "On-site",
])

const VALID_EMPLOYMENT_TYPES: ReadonlySet<EmploymentType> = new Set([
  "Full-time",
  "Internship",
])

export function createDefaultUserProfile(userId = DEFAULT_DEMO_USER_ID): UserProfile {
  return {
    id: `prof_${userId}`,
    userId,
    personalInfo: {
      fullName: "Alex Student",
      email: "alex@college.edu",
      emailManagedByAuth: true,
      phone: "",
      avatarUrl: "",
      college: "National Institute of Technology",
      degree: "B.Tech",
      branch: "Computer Science",
      graduationYear: "2026",
      currentSemester: "7th Semester",
    },
    careerPreferences: {
      desiredRoles: ["Frontend Engineer", "Full Stack Developer"],
      preferredIndustries: ["SaaS", "FinTech", "Developer Tools"],
      preferredLocations: ["Remote", "Bengaluru"],
      workModes: ["Remote", "Hybrid"],
      employmentTypes: ["Internship", "Full-time"],
      expectedSalaryMin: "",
      expectedSalaryMax: "",
      currency: "INR",
      availabilityDate: "",
    },
    skills: [
      { id: "sk_react", name: "React", category: "Framework & Tool", proficiency: "Advanced" },
      { id: "sk_nextjs", name: "Next.js", category: "Framework & Tool", proficiency: "Intermediate" },
      { id: "sk_ts", name: "TypeScript", category: "Language", proficiency: "Intermediate" },
      { id: "sk_node", name: "Node.js", category: "Technical", proficiency: "Intermediate" },
    ],
    links: {
      github: "https://github.com/alexstudent",
      linkedin: "https://linkedin.com/in/alexstudent",
      portfolio: "",
      leetcode: "",
      otherLinks: [],
    },
    updatedAt: "2026-12-08T00:00:00.000Z",
  }
}

function inferCategoryForLegacySkill(skillName: string): SkillCategory {
  const lower = skillName.toLowerCase()
  if (["java", "python", "typescript", "javascript", "c++", "sql", "go"].includes(lower)) {
    return "Language"
  }
  if (["react", "next.js", "tailwind css", "docker", "git", "figma", "spring boot", "fastapi"].includes(lower)) {
    return "Framework & Tool"
  }
  if (["communication", "leadership", "teamwork"].includes(lower)) {
    return "Soft Skill"
  }
  return "Technical"
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return Array.from(
    new Set(
      raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  )
}

function sanitizeSkills(raw: unknown): ProfileSkill[] {
  if (!Array.isArray(raw)) return []
  const seenNames = new Set<string>()
  const result: ProfileSkill[] = []

  for (const item of raw) {
    if (typeof item === "string") {
      const clean = item.trim()
      if (!clean || seenNames.has(clean.toLowerCase())) continue
      seenNames.add(clean.toLowerCase())
      result.push({
        id: createStableId("sk"),
        name: clean,
        category: inferCategoryForLegacySkill(clean),
        proficiency: "Intermediate",
      })
      continue
    }

    if (typeof item !== "object" || item === null) continue
    const r = item as Record<string, unknown>
    if (typeof r.name !== "string" || !r.name.trim()) continue
    const cleanName = r.name.trim()
    if (seenNames.has(cleanName.toLowerCase())) continue
    seenNames.add(cleanName.toLowerCase())

    result.push({
      id: typeof r.id === "string" && r.id.trim() ? r.id : createStableId("sk"),
      name: cleanName,
      category: VALID_CATEGORIES.has(r.category as SkillCategory)
        ? (r.category as SkillCategory)
        : inferCategoryForLegacySkill(cleanName),
      proficiency: VALID_PROFICIENCIES.has(r.proficiency as SkillProficiency)
        ? (r.proficiency as SkillProficiency)
        : "Intermediate",
      wantToImprove: typeof r.wantToImprove === "boolean" ? r.wantToImprove : undefined,
    })
  }

  return result
}

function sanitizeOtherLinks(raw: unknown): OtherProfileLink[] {
  if (!Array.isArray(raw)) return []
  const out: OtherProfileLink[] = []
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue
    const r = item as Record<string, unknown>
    if (typeof r.label !== "string" || typeof r.url !== "string") continue
    out.push({
      id: typeof r.id === "string" && r.id.trim() ? r.id : createStableId("lnk"),
      label: r.label.trim(),
      url: r.url.trim(),
    })
  }
  return out
}

/**
 * Validates and migrates both:
 * 1) Full UserProfile payloads
 * 2) Legacy v1 StudentProfileContext payloads ({ id, name, email, skills: string[], preferredRole, preferredLocation })
 */
function validateAndMigrateProfile(raw: unknown): UserProfile | null {
  if (typeof raw !== "object" || raw === null) return null
  const r = raw as Record<string, unknown>

  // Case A: Full UserProfile shape
  if (typeof r.personalInfo === "object" && r.personalInfo !== null) {
    const fallback = createDefaultUserProfile(
      typeof r.userId === "string" && r.userId.trim() ? r.userId : DEFAULT_DEMO_USER_ID
    )
    const p = r.personalInfo as Record<string, unknown>
    const c =
      typeof r.careerPreferences === "object" && r.careerPreferences !== null
        ? (r.careerPreferences as Record<string, unknown>)
        : {}
    const l =
      typeof r.links === "object" && r.links !== null
        ? (r.links as Record<string, unknown>)
        : {}

    const workModes = Array.isArray(c.workModes)
      ? c.workModes.filter((m): m is WorkMode => VALID_WORK_MODES.has(m as WorkMode))
      : fallback.careerPreferences.workModes

    const employmentTypes = Array.isArray(c.employmentTypes)
      ? c.employmentTypes.filter((e): e is EmploymentType =>
          VALID_EMPLOYMENT_TYPES.has(e as EmploymentType)
        )
      : fallback.careerPreferences.employmentTypes

    return {
      id: typeof r.id === "string" && r.id.trim() ? r.id : fallback.id,
      userId: fallback.userId,
      personalInfo: {
        fullName:
          typeof p.fullName === "string" ? p.fullName : fallback.personalInfo.fullName,
        email: typeof p.email === "string" ? p.email : fallback.personalInfo.email,
        emailManagedByAuth:
          typeof p.emailManagedByAuth === "boolean"
            ? p.emailManagedByAuth
            : fallback.personalInfo.emailManagedByAuth,
        phone: typeof p.phone === "string" ? p.phone : "",
        avatarUrl: typeof p.avatarUrl === "string" ? p.avatarUrl : "",
        college: typeof p.college === "string" ? p.college : "",
        degree: typeof p.degree === "string" ? p.degree : "",
        branch: typeof p.branch === "string" ? p.branch : "",
        graduationYear: typeof p.graduationYear === "string" ? p.graduationYear : "",
        currentSemester: typeof p.currentSemester === "string" ? p.currentSemester : "",
      },
      careerPreferences: {
        desiredRoles: Array.isArray(c.desiredRoles)
          ? sanitizeStringArray(c.desiredRoles)
          : fallback.careerPreferences.desiredRoles,
        preferredIndustries: Array.isArray(c.preferredIndustries)
          ? sanitizeStringArray(c.preferredIndustries)
          : fallback.careerPreferences.preferredIndustries,
        preferredLocations: Array.isArray(c.preferredLocations)
          ? sanitizeStringArray(c.preferredLocations)
          : fallback.careerPreferences.preferredLocations,
        workModes,
        employmentTypes,
        expectedSalaryMin:
          typeof c.expectedSalaryMin === "string" ? c.expectedSalaryMin : "",
        expectedSalaryMax:
          typeof c.expectedSalaryMax === "string" ? c.expectedSalaryMax : "",
        currency:
          typeof c.currency === "string" && c.currency.trim() ? c.currency : "INR",
        availabilityDate:
          typeof c.availabilityDate === "string" ? c.availabilityDate : "",
      },
      skills: Array.isArray(r.skills) ? sanitizeSkills(r.skills) : fallback.skills,
      links: {
        github: typeof l.github === "string" ? l.github : "",
        linkedin: typeof l.linkedin === "string" ? l.linkedin : "",
        portfolio: typeof l.portfolio === "string" ? l.portfolio : "",
        leetcode: typeof l.leetcode === "string" ? l.leetcode : "",
        otherLinks: sanitizeOtherLinks(l.otherLinks),
      },
      updatedAt:
        typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
    }
  }

  // Case B: Legacy v1 StudentProfileContext shape ({ id, name, email, skills, preferredRole, preferredLocation })
  const hasLegacyKeys =
    typeof r.name === "string" ||
    typeof r.email === "string" ||
    Array.isArray(r.skills) ||
    typeof r.preferredRole === "string" ||
    typeof r.preferredLocation === "string"

  if (!hasLegacyKeys) return null

  const userId =
    typeof r.id === "string" && r.id.trim() ? r.id.trim() : DEFAULT_DEMO_USER_ID
  const base = createDefaultUserProfile(userId)

  const migratedSkills = Array.isArray(r.skills) ? sanitizeSkills(r.skills) : base.skills
  const migratedRoles =
    typeof r.preferredRole === "string" && r.preferredRole.trim()
      ? [r.preferredRole.trim()]
      : base.careerPreferences.desiredRoles
  const migratedLocations =
    typeof r.preferredLocation === "string" && r.preferredLocation.trim()
      ? [r.preferredLocation.trim()]
      : base.careerPreferences.preferredLocations

  return {
    ...base,
    personalInfo: {
      ...base.personalInfo,
      fullName:
        typeof r.name === "string" && r.name.trim()
          ? r.name.trim()
          : base.personalInfo.fullName,
      email:
        typeof r.email === "string" && r.email.trim()
          ? r.email.trim()
          : base.personalInfo.email,
    },
    careerPreferences: {
      ...base.careerPreferences,
      desiredRoles: migratedRoles,
      preferredLocations: migratedLocations,
    },
    skills: migratedSkills.length > 0 ? migratedSkills : base.skills,
    updatedAt: new Date().toISOString(),
  }
}

export class LocalProfileRepository implements ProfileRepository {
  readSync(userId = DEFAULT_DEMO_USER_ID): UserProfile {
    const fallback = createDefaultUserProfile(userId)
    const result = versionedStorage.read<UserProfile>(
      STORAGE_KEYS.USER_PROFILE_CONTEXT,
      PROFILE_STORAGE_VERSION,
      validateAndMigrateProfile,
      fallback
    )
    if (result.data.userId !== userId && userId !== DEFAULT_DEMO_USER_ID) {
      return createDefaultUserProfile(userId)
    }
    return result.data
  }

  async getByUserId(userId = DEFAULT_DEMO_USER_ID): Promise<UserProfile> {
    return this.readSync(userId)
  }

  async save(profile: UserProfile): Promise<UserProfile> {
    const nextProfile: UserProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    }

    const writeResult = versionedStorage.write(
      STORAGE_KEYS.USER_PROFILE_CONTEXT,
      PROFILE_STORAGE_VERSION,
      nextProfile
    )
    if (!writeResult.ok) {
      throw new Error(writeResult.error || "Unable to save profile.")
    }

    domainEvents.emit("profile:changed", { userId: nextProfile.userId })
    return nextProfile
  }

  async update(userId: string, patch: UpdateProfileInput): Promise<UserProfile> {
    const current = this.readSync(userId)
    const merged: UserProfile = {
      ...current,
      personalInfo: {
        ...current.personalInfo,
        ...(patch.personalInfo ?? {}),
      },
      careerPreferences: {
        ...current.careerPreferences,
        ...(patch.careerPreferences ?? {}),
      },
      skills: patch.skills ?? current.skills,
      links: {
        ...current.links,
        ...(patch.links ?? {}),
      },
      updatedAt: new Date().toISOString(),
    }

    return this.save(merged)
  }
}

export const localProfileRepository = new LocalProfileRepository()
export const profileRepository: ProfileRepository = localProfileRepository
