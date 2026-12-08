import type { Difficulty } from "@/lib/mock-problems"
import type { AptitudeCategory } from "@/lib/mock-aptitude"

export type CodingActionType = "solved" | "unsolved" | "run" | "submitted"

export interface CodingProblemRecord {
  id: string
  userId: string
  problemId: number
  slug: string
  title: string
  difficulty: Difficulty
  topics: string[]
  solved: boolean
  attemptsCount: number
  lastAction: CodingActionType
  updatedAt: string
}

export interface AptitudeTopicResult {
  topic: string
  attempted: number
  correct: number
  incorrect: number
}

export interface AptitudeSessionRecord {
  id: string
  userId: string
  category: AptitudeCategory | "Mixed"
  mode: "timed" | "mixed" | "category"
  totalQuestions: number
  attempted: number
  correct: number
  incorrect: number
  unanswered: number
  accuracy: number
  timeSpentSeconds: number
  topicBreakdown: AptitudeTopicResult[]
  completedAt: string
}

export type PreparationTopicStatus = "not_started" | "in_progress" | "completed"

export interface PreparationProgressRecord {
  id: string
  userId: string
  subjectId: string
  subjectName: string
  topicName: string
  status: PreparationTopicStatus
  progressPercent: number
  updatedAt: string
}

export type ActivityTimelineCategory =
  | "preparation"
  | "coding"
  | "aptitude"
  | "application"
  | "interview"

export interface ActivityTimelineItem {
  id: string
  category: ActivityTimelineCategory
  title: string
  detail: string
  timestamp: string
  href: string
}
