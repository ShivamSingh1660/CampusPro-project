import type { Application, InterviewType } from "@/features/applications/types/application"
import type { Job } from "@/features/jobs/types/job"

export type InterviewPracticeSection = "HR" | "Technical" | "Behavioral"

export const HR_COMMUNICATION_CATEGORIES = [
  "Self Introduction",
  "Strengths and Weaknesses",
  "Career Goals",
  "Teamwork",
  "Leadership",
  "Conflict Resolution",
  "Problem Solving",
  "Company and Role Fit",
  "Situational Questions",
  "Behavioral Questions",
] as const

export type HrCommunicationCategory = (typeof HR_COMMUNICATION_CATEGORIES)[number]

export type PracticeStatus = "Not Started" | "Practiced" | "Needs Improvement"

export interface InterviewPrepQuestion {
  id: string
  section: InterviewPracticeSection
  topic: string
  hrCategory?: HrCommunicationCategory
  question: string
  difficulty: "Easy" | "Medium" | "Hard"
  tips: string[]
  sampleAnswer?: string
}

export interface QuestionPracticeRecord {
  id: string
  userId: string
  questionId: string
  answer: string
  status: PracticeStatus
  bookmarked?: boolean
  bookmarkedAt?: string
  updatedAt: string
}

export interface ChecklistItemDefinition {
  key: string
  label: string
}

export const INTERVIEW_CHECKLIST_ITEMS: ChecklistItemDefinition[] = [
  { key: "research_company", label: "Research company" },
  { key: "understand_jd", label: "Understand job description" },
  { key: "revise_technical", label: "Revise required technical topics" },
  { key: "prepare_projects", label: "Prepare project explanations" },
  { key: "practice_hr", label: "Practice HR questions" },
  {
    key: "prepare_interviewer_questions",
    label: "Prepare questions for interviewer",
  },
]

export interface InterviewChecklistRecord {
  id: string
  userId: string
  applicationId: string
  completedKeys: string[]
  updatedAt: string
}

export interface ScheduledInterview {
  application: Application
  job: Job | null
  companyName: string
  jobTitle: string
  scheduledAt: string
  timestamp: number
  isUpcoming: boolean
  round: string
  interviewType?: InterviewType
  prepNotes: string
}
