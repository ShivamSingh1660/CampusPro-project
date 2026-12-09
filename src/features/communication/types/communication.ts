export type SelfIntroSectionKey =
  | "greetingAndName"
  | "education"
  | "technicalSkills"
  | "projectsAndAchievements"
  | "strengths"
  | "careerObjective"

export type SelfIntroSections = Record<SelfIntroSectionKey, string>

export interface SelfIntroductionRecord {
  sections: SelfIntroSections
  updatedAt: string
}

export interface CommunicationExerciseDefinition {
  id: string
  title: string
  prompt: string
  guidance: string[]
  targetDurationLabel: string
}

export interface CommunicationExerciseRecord {
  id: string
  exerciseId: string
  responseDraft: string
  completed: boolean
  completedAt?: string
  updatedAt: string
}

export interface CommunicationWorkspaceRecord {
  userId: string
  selfIntro: SelfIntroductionRecord
  exercises: CommunicationExerciseRecord[]
  updatedAt: string
}
