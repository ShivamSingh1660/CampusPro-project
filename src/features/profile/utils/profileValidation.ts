import type { UserProfile } from "@/features/profile/types/profile"

export interface ProfileValidationErrors {
  fullName?: string
  email?: string
  phone?: string
  avatarUrl?: string
  graduationYear?: string
  expectedSalary?: string
  github?: string
  linkedin?: string
  portfolio?: string
  leetcode?: string
  otherLinks?: Record<string, string>
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export function isValidAvatarInput(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.startsWith("data:image/")) return true
  return isValidHttpUrl(trimmed)
}

export function validateUserProfile(profile: UserProfile): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {}

  if (!profile.personalInfo.fullName.trim() || profile.personalInfo.fullName.trim().length < 2) {
    errors.fullName = "Full name is required (at least 2 characters)."
  }

  const email = profile.personalInfo.email.trim()
  if (!email) {
    errors.email = "Email is required."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address."
  }

  const phone = profile.personalInfo.phone.trim()
  if (phone) {
    const digits = phone.replace(/[\s\-()+]/g, "")
    if (!/^\d{7,15}$/.test(digits)) {
      errors.phone = "Enter a valid phone number (7–15 digits)."
    }
  }

  if (!isValidAvatarInput(profile.personalInfo.avatarUrl)) {
    errors.avatarUrl = "Avatar must be an https:// URL or uploaded image."
  }

  const gradYear = profile.personalInfo.graduationYear.trim()
  if (gradYear) {
    const yearNum = Number(gradYear)
    if (!/^\d{4}$/.test(gradYear) || yearNum < 2000 || yearNum > 2035) {
      errors.graduationYear = "Enter a valid 4-digit graduation year (2000–2035)."
    }
  }

  const salMinRaw = profile.careerPreferences.expectedSalaryMin.trim()
  const salMaxRaw = profile.careerPreferences.expectedSalaryMax.trim()
  if (salMinRaw || salMaxRaw) {
    const minVal = salMinRaw ? Number(salMinRaw) : 0
    const maxVal = salMaxRaw ? Number(salMaxRaw) : Infinity
    if (
      (salMinRaw && (Number.isNaN(minVal) || minVal < 0)) ||
      (salMaxRaw && (Number.isNaN(maxVal) || maxVal < 0))
    ) {
      errors.expectedSalary = "Expected salary/stipend must be a positive number."
    } else if (salMinRaw && salMaxRaw && minVal > maxVal) {
      errors.expectedSalary = "Minimum salary cannot exceed maximum salary."
    }
  }

  if (!isValidHttpUrl(profile.links.github)) {
    errors.github = "Enter a valid GitHub URL starting with https:// or http://."
  }
  if (!isValidHttpUrl(profile.links.linkedin)) {
    errors.linkedin = "Enter a valid LinkedIn URL starting with https:// or http://."
  }
  if (!isValidHttpUrl(profile.links.portfolio)) {
    errors.portfolio = "Enter a valid Portfolio URL starting with https:// or http://."
  }
  if (!isValidHttpUrl(profile.links.leetcode)) {
    errors.leetcode = "Enter a valid LeetCode URL starting with https:// or http://."
  }

  const otherLinkErrors: Record<string, string> = {}
  for (const item of profile.links.otherLinks) {
    if (item.url.trim() && !isValidHttpUrl(item.url)) {
      otherLinkErrors[item.id] = "Enter a valid URL starting with https:// or http://."
    }
  }
  if (Object.keys(otherLinkErrors).length > 0) {
    errors.otherLinks = otherLinkErrors
  }

  return errors
}

export function hasValidationErrors(errors: ProfileValidationErrors): boolean {
  return Object.keys(errors).length > 0
}
