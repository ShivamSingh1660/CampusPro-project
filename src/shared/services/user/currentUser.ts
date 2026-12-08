import type { User } from "@/lib/api/auth"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"

/**
 * Current user and student skill context abstraction.
 * Aligns with the existing User shape in src/lib/api/auth.ts and Profile defaults
 * so authenticated user context can drop in seamlessly later.
 */
export interface StudentProfileContext extends User {
  skills: string[]
  preferredRole?: string
  preferredLocation?: string
  isDemo: boolean
}

const DEMO_USER_PROFILE: StudentProfileContext = {
  id: "123",
  name: "Alex Student",
  email: "alex@college.edu",
  setupCompleted: true,
  skills: ["React", "Node.js", "Next.js", "TypeScript"],
  preferredRole: "Frontend Engineer",
  preferredLocation: "Remote",
  isDemo: true,
}

const USER_CONTEXT_VERSION = 1

function validateProfileContext(raw: unknown): Partial<StudentProfileContext> | null {
  if (typeof raw !== "object" || raw === null) return null
  const record = raw as Record<string, unknown>

  const skills = Array.isArray(record.skills)
    ? record.skills.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
    : undefined

  return {
    id: typeof record.id === "string" && record.id.trim() ? record.id : undefined,
    name: typeof record.name === "string" && record.name.trim() ? record.name : undefined,
    email: typeof record.email === "string" && record.email.trim() ? record.email : undefined,
    skills,
    preferredRole: typeof record.preferredRole === "string" ? record.preferredRole : undefined,
    preferredLocation:
      typeof record.preferredLocation === "string" ? record.preferredLocation : undefined,
  }
}

export function getCurrentUserContext(): StudentProfileContext {
  const { data } = versionedStorage.read<Partial<StudentProfileContext>>(
    STORAGE_KEYS.USER_PROFILE_CONTEXT,
    USER_CONTEXT_VERSION,
    validateProfileContext,
    {}
  )

  return {
    ...DEMO_USER_PROFILE,
    ...data,
    skills: data.skills && data.skills.length > 0 ? data.skills : DEMO_USER_PROFILE.skills,
    isDemo: true,
  }
}

export function saveStudentSkillsContext(skills: string[]): void {
  const cleanSkills = Array.from(
    new Set(skills.map((s) => s.trim()).filter((s) => s.length > 0))
  )
  const current = getCurrentUserContext()
  versionedStorage.write(STORAGE_KEYS.USER_PROFILE_CONTEXT, USER_CONTEXT_VERSION, {
    id: current.id,
    name: current.name,
    email: current.email,
    skills: cleanSkills,
    preferredRole: current.preferredRole,
    preferredLocation: current.preferredLocation,
  })
}
