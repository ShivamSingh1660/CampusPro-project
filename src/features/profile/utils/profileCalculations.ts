import type { UserProfile } from "@/features/profile/types/profile"

export interface MissingProfileField {
  section: "Personal Information" | "Career Preferences" | "Skills" | "Links"
  field: string
  label: string
  important: boolean
}

export interface ProfileSectionCompletion {
  id: "personal" | "career" | "skills" | "links"
  label: "Personal Information" | "Career Preferences" | "Skills" | "Links"
  completedCount: number
  totalCount: number
  completed: boolean
}

export interface ProfileCompletionSummary {
  percentage: number
  completedSections: string[]
  sectionStatuses: ProfileSectionCompletion[]
  missingImportantFields: MissingProfileField[]
  suggestions: string[]
}

interface Criterion {
  sectionId: ProfileSectionCompletion["id"]
  sectionLabel: ProfileSectionCompletion["label"]
  field: string
  label: string
  important: boolean
  weight: number
  satisfied: (p: UserProfile) => boolean
  suggestion: string
}

const PROFILE_COMPLETION_CRITERIA: Criterion[] = [
  // Personal Information
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "fullName",
    label: "Full name",
    important: true,
    weight: 2,
    satisfied: (p) => p.personalInfo.fullName.trim().length >= 2,
    suggestion: "Add your full name under Personal Information.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "email",
    label: "Email address",
    important: true,
    weight: 2,
    satisfied: (p) => p.personalInfo.email.trim().length > 0,
    suggestion: "Ensure your primary email address is set.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "phone",
    label: "Phone number",
    important: false,
    weight: 1,
    satisfied: (p) => p.personalInfo.phone.trim().length >= 7,
    suggestion: "Add a phone number so recruiters and resume exports stay complete.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "college",
    label: "College / University",
    important: true,
    weight: 2,
    satisfied: (p) => p.personalInfo.college.trim().length > 0,
    suggestion: "Add your college or university name.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "degree",
    label: "Degree & branch",
    important: true,
    weight: 2,
    satisfied: (p) =>
      p.personalInfo.degree.trim().length > 0 && p.personalInfo.branch.trim().length > 0,
    suggestion: "Specify both your degree and branch/department.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "graduationYear",
    label: "Graduation year",
    important: true,
    weight: 2,
    satisfied: (p) => p.personalInfo.graduationYear.trim().length === 4,
    suggestion: "Add your expected graduation year.",
  },
  {
    sectionId: "personal",
    sectionLabel: "Personal Information",
    field: "currentSemester",
    label: "Current semester",
    important: false,
    weight: 1,
    satisfied: (p) => p.personalInfo.currentSemester.trim().length > 0,
    suggestion: "Add your current semester for eligibility context.",
  },

  // Career Preferences
  {
    sectionId: "career",
    sectionLabel: "Career Preferences",
    field: "desiredRoles",
    label: "Desired job roles",
    important: true,
    weight: 2,
    satisfied: (p) => p.careerPreferences.desiredRoles.length > 0,
    suggestion: "Add at least one desired role to improve job relevance matching.",
  },
  {
    sectionId: "career",
    sectionLabel: "Career Preferences",
    field: "preferredLocations",
    label: "Preferred locations",
    important: true,
    weight: 2,
    satisfied: (p) => p.careerPreferences.preferredLocations.length > 0,
    suggestion: "Select at least one preferred work location.",
  },
  {
    sectionId: "career",
    sectionLabel: "Career Preferences",
    field: "workModes",
    label: "Preferred work modes",
    important: true,
    weight: 2,
    satisfied: (p) => p.careerPreferences.workModes.length > 0,
    suggestion: "Choose Remote, Hybrid, or On-site preferences.",
  },
  {
    sectionId: "career",
    sectionLabel: "Career Preferences",
    field: "employmentTypes",
    label: "Employment type",
    important: true,
    weight: 2,
    satisfied: (p) => p.careerPreferences.employmentTypes.length > 0,
    suggestion: "Select Internship and/or Full-time preferences.",
  },
  {
    sectionId: "career",
    sectionLabel: "Career Preferences",
    field: "expectedSalary",
    label: "Expected salary / stipend",
    important: false,
    weight: 1,
    satisfied: (p) =>
      p.careerPreferences.expectedSalaryMin.trim().length > 0 ||
      p.careerPreferences.expectedSalaryMax.trim().length > 0,
    suggestion: "Add an expected salary or stipend range.",
  },

  // Skills
  {
    sectionId: "skills",
    sectionLabel: "Skills",
    field: "skills",
    label: "At least 3 skills",
    important: true,
    weight: 3,
    satisfied: (p) => p.skills.length >= 3,
    suggestion: "Add at least 3 skills to unlock stronger job relevance scores.",
  },
  {
    sectionId: "skills",
    sectionLabel: "Skills",
    field: "softSkills",
    label: "Soft skills or multiple categories",
    important: false,
    weight: 1,
    satisfied: (p) =>
      p.skills.some((s) => s.category === "Soft Skill") ||
      new Set(p.skills.map((s) => s.category)).size >= 2,
    suggestion: "Include a mix of technical and soft skills for a balanced profile.",
  },

  // Links
  {
    sectionId: "links",
    sectionLabel: "Links",
    field: "githubOrLinkedin",
    label: "GitHub or LinkedIn profile",
    important: true,
    weight: 2,
    satisfied: (p) =>
      p.links.github.trim().length > 0 || p.links.linkedin.trim().length > 0,
    suggestion: "Add your GitHub or LinkedIn URL.",
  },
  {
    sectionId: "links",
    sectionLabel: "Links",
    field: "portfolioOrLeetcode",
    label: "Portfolio or LeetCode link",
    important: false,
    weight: 1,
    satisfied: (p) =>
      p.links.portfolio.trim().length > 0 || p.links.leetcode.trim().length > 0,
    suggestion: "Add a Portfolio or LeetCode link to showcase your work.",
  },
]

export function calculateProfileCompletion(
  profile: UserProfile
): ProfileCompletionSummary {
  let earnedWeight = 0
  let totalWeight = 0

  const sectionTotals = new Map<
    ProfileSectionCompletion["id"],
    { label: ProfileSectionCompletion["label"]; completed: number; total: number }
  >()

  const missingImportantFields: MissingProfileField[] = []
  const suggestions: string[] = []

  for (const criterion of PROFILE_COMPLETION_CRITERIA) {
    totalWeight += criterion.weight
    const passed = criterion.satisfied(profile)
    if (passed) {
      earnedWeight += criterion.weight
    } else {
      if (criterion.important) {
        missingImportantFields.push({
          section: criterion.sectionLabel,
          field: criterion.field,
          label: criterion.label,
          important: true,
        })
      }
      suggestions.push(criterion.suggestion)
    }

    const currentSection = sectionTotals.get(criterion.sectionId) ?? {
      label: criterion.sectionLabel,
      completed: 0,
      total: 0,
    }
    currentSection.total += 1
    if (passed) currentSection.completed += 1
    sectionTotals.set(criterion.sectionId, currentSection)
  }

  const sectionStatuses: ProfileSectionCompletion[] = Array.from(
    sectionTotals.entries()
  ).map(([id, info]) => ({
    id,
    label: info.label,
    completedCount: info.completed,
    totalCount: info.total,
    completed: info.completed === info.total,
  }))

  const completedSections = sectionStatuses
    .filter((section) => section.completed)
    .map((section) => section.label)

  const percentage =
    totalWeight === 0 ? 0 : Math.round((earnedWeight / totalWeight) * 100)

  return {
    percentage,
    completedSections,
    sectionStatuses,
    missingImportantFields,
    suggestions: suggestions.slice(0, 5),
  }
}
