import type { Application } from "@/features/applications/types/application"
import type { QuestionPracticeRecord } from "@/features/interviews/types/interview"
import type { Job } from "@/features/jobs/types/job"
import type { PreparationProgressRecord } from "@/features/analytics/types/analytics"

export type CompanyPrepStatus = "Not Started" | "Preparing" | "Ready"

export interface CompanyChecklistItemDefinition {
  key: string
  label: string
}

export const COMPANY_PREP_CHECKLIST_ITEMS: CompanyChecklistItemDefinition[] = [
  { key: "research_company", label: "Research company" },
  { key: "understand_role", label: "Understand job role" },
  { key: "review_skills", label: "Review required skills" },
  { key: "revise_technical", label: "Revise technical subjects" },
  { key: "practice_coding", label: "Practice coding questions" },
  { key: "prepare_projects", label: "Prepare project explanations" },
  { key: "practice_hr", label: "Practice HR questions" },
  { key: "prepare_questions", label: "Prepare questions for interviewer" },
]

export interface CompanyNoteItem {
  id: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface UserCompanyPrepRecord {
  id: string
  userId: string
  companyId: string
  bookmarked: boolean
  bookmarkedAt?: string
  explored: boolean
  status: CompanyPrepStatus
  checklistCompletedKeys: string[]
  notes: CompanyNoteItem[]
  userSelectionNotes: string
  updatedAt: string
}

/**
 * Public company catalog entity derived strictly from verified Jobs catalog records.
 * Verified vs unavailable details (e.g., official selection rounds) are explicitly tracked.
 */
export interface CompanyCatalogProfile {
  companyId: string
  companyName: string
  companyLogo: string
  industry: string
  size: string
  website: string
  about: string
  commonRoles: string[]
  requiredSkills: string[]
  locations: string[]
  activeJobs: Job[]
  isCatalogVerified: boolean
  verifiedSelectionProcess: string[] | null
  verifiedInterviewRounds: string[] | null
}

export interface CompanyDirectoryItem {
  company: CompanyCatalogProfile
  userPrep: UserCompanyPrepRecord
  checklistCompletionPercent: number
  applicationsCount: number
  latestApplicationStatus: Application["status"] | null
}

export interface LinkedPrepTopicItem {
  topicId: string
  subjectId: string
  topicName: string
  matchedSkills: string[]
  progressStatus: PreparationProgressRecord["status"]
  progressPercent: number
}

export interface LinkedHrQuestionItem {
  questionId: string
  category: string
  question: string
  practiceStatus: QuestionPracticeRecord["status"]
}

export interface CompanyDetailWorkspaceData {
  company: CompanyCatalogProfile
  userPrep: UserCompanyPrepRecord
  checklistCompletionPercent: number
  companyApplications: Array<{
    application: Application
    job: Job
  }>
  linkedPrepTopics: LinkedPrepTopicItem[]
  linkedHrQuestions: LinkedHrQuestionItem[]
}
