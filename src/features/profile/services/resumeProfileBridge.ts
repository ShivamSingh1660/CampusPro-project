import type { Education, ResumeData } from "@/app/resume/types"
import type { UserProfile } from "@/features/profile/types/profile"

/**
 * Non-destructively merges UserProfile information into ResumeData when explicitly
 * triggered by the user. Preserves existing summary, experience, projects,
 * certifications, achievements, extraActivities, settings, and custom skills.
 */
export function mergeProfileIntoResume(
  existing: ResumeData,
  profile: UserProfile
): { nextResume: ResumeData; addedSkillsCount: number; addedEducation: boolean } {
  const cleanLocation =
    profile.careerPreferences.preferredLocations[0] || existing.personalInfo.location
  const cleanTitle =
    profile.careerPreferences.desiredRoles[0] || existing.personalInfo.title

  const existingSkillSet = new Set(
    existing.skills.map((skill) => skill.trim().toLowerCase())
  )
  const newSkillsFromProfile = profile.skills
    .map((s) => s.name.trim())
    .filter((name) => name.length > 0 && !existingSkillSet.has(name.toLowerCase()))

  const nextSkills = [...existing.skills, ...newSkillsFromProfile]

  const collegeName = profile.personalInfo.college.trim()
  const hasMatchingEducation = collegeName
    ? existing.education.some(
        (edu) => edu.institution.trim().toLowerCase() === collegeName.toLowerCase()
      )
    : true

  let nextEducation: Education[] = existing.education
  let addedEducation = false

  if (collegeName && !hasMatchingEducation) {
    const degreeLabel = [profile.personalInfo.degree, profile.personalInfo.branch]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" in ")

    const newEdu: Education = {
      id: `edu_profile_${Date.now().toString(36)}`,
      degree: degreeLabel || "Undergraduate Degree",
      institution: collegeName,
      location: cleanLocation || "",
      startYear: "",
      endYear: profile.personalInfo.graduationYear.trim(),
      score: "",
    }
    nextEducation = [newEdu, ...existing.education]
    addedEducation = true
  }

  const nextResume: ResumeData = {
    ...existing,
    personalInfo: {
      ...existing.personalInfo,
      fullName: profile.personalInfo.fullName.trim() || existing.personalInfo.fullName,
      title: cleanTitle,
      email: profile.personalInfo.email.trim() || existing.personalInfo.email,
      phone: profile.personalInfo.phone.trim() || existing.personalInfo.phone,
      location: cleanLocation,
      linkedin: profile.links.linkedin.trim() || existing.personalInfo.linkedin,
      github: profile.links.github.trim() || existing.personalInfo.github,
      portfolio: profile.links.portfolio.trim() || existing.personalInfo.portfolio,
      photoUrl: profile.personalInfo.avatarUrl.trim() || existing.personalInfo.photoUrl,
    },
    education: nextEducation,
    skills: nextSkills,
  }

  return {
    nextResume,
    addedSkillsCount: newSkillsFromProfile.length,
    addedEducation,
  }
}
