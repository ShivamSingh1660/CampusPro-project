import type { EmploymentType, WorkMode } from "@/features/jobs/types/job"

export type SkillCategory =
  | "Technical"
  | "Language"
  | "Framework & Tool"
  | "Soft Skill"

export type SkillProficiency = "Beginner" | "Intermediate" | "Advanced"

export interface ProfileSkill {
  id: string
  name: string
  category: SkillCategory
  proficiency: SkillProficiency
  wantToImprove?: boolean
}

export interface ProfilePersonalInfo {
  fullName: string
  email: string
  emailManagedByAuth: boolean
  phone: string
  avatarUrl: string
  college: string
  degree: string
  branch: string
  graduationYear: string
  currentSemester: string
}

export interface ProfileCareerPreferences {
  desiredRoles: string[]
  preferredIndustries: string[]
  preferredLocations: string[]
  workModes: WorkMode[]
  employmentTypes: EmploymentType[]
  expectedSalaryMin: string
  expectedSalaryMax: string
  currency: string
  availabilityDate: string
}

export interface OtherProfileLink {
  id: string
  label: string
  url: string
}

export interface ProfileLinks {
  github: string
  linkedin: string
  portfolio: string
  leetcode: string
  otherLinks: OtherProfileLink[]
}

export interface UserProfile {
  id: string
  userId: string
  personalInfo: ProfilePersonalInfo
  careerPreferences: ProfileCareerPreferences
  skills: ProfileSkill[]
  links: ProfileLinks
  updatedAt: string
}

export interface UpdateProfileInput {
  personalInfo?: Partial<ProfilePersonalInfo>
  careerPreferences?: Partial<ProfileCareerPreferences>
  skills?: ProfileSkill[]
  links?: Partial<ProfileLinks>
}
