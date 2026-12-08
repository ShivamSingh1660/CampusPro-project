import {
  profileRepository,
  type ProfileRepository,
} from "@/features/profile/services/profileRepository"
import type {
  ProfileSkill,
  UpdateProfileInput,
  UserProfile,
} from "@/features/profile/types/profile"
import {
  hasValidationErrors,
  validateUserProfile,
} from "@/features/profile/utils/profileValidation"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class ProfileService {
  private readonly repo: ProfileRepository

  constructor(repo: ProfileRepository) {
    this.repo = repo
  }

  async getProfile(userId = getCurrentUserContext().id): Promise<UserProfile> {
    return this.repo.getByUserId(userId)
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    const errors = validateUserProfile(profile)
    if (hasValidationErrors(errors)) {
      const firstError =
        errors.fullName ||
        errors.email ||
        errors.phone ||
        errors.avatarUrl ||
        errors.graduationYear ||
        errors.expectedSalary ||
        errors.github ||
        errors.linkedin ||
        errors.portfolio ||
        errors.leetcode ||
        "Please fix validation errors before saving your profile."
      throw new Error(firstError)
    }

    return this.repo.save(profile)
  }

  async updateProfile(
    patch: UpdateProfileInput,
    userId = getCurrentUserContext().id
  ): Promise<UserProfile> {
    const current = await this.repo.getByUserId(userId)
    const next: UserProfile = {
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
    }
    return this.saveProfile(next)
  }

  async toggleSkillImprovement(
    skillId: string,
    userId = getCurrentUserContext().id
  ): Promise<UserProfile> {
    const current = await this.repo.getByUserId(userId)
    const nextSkills: ProfileSkill[] = current.skills.map((skill) =>
      skill.id === skillId
        ? { ...skill, wantToImprove: !skill.wantToImprove }
        : skill
    )
    return this.repo.update(userId, { skills: nextSkills })
  }
}

export const profileService = new ProfileService(profileRepository)
