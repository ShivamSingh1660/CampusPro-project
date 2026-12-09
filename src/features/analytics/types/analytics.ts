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
  bookmarked?: boolean
  bookmarkedAt?: string
  updatedAt: string
}

export interface AptitudeTopicResult {
  topic: string
  attempted: number
  correct: number
  incorrect: number
}

export type SessionKind = "aptitude_practice" | "mock_test"
export type MockTestDifficulty = "Mixed" | "Easy" | "Medium" | "Hard"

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
  sessionKind?: SessionKind
  testName?: string
  categoryLabel?: string
  difficulty?: MockTestDifficulty
  configuredDurationSeconds?: number
  questionIds?: number[]
  answers?: Record<number, number>
}

export type PreparationTopicStatus = "not_started" | "in_progress" | "completed"

export interface PreparationProgressRecord {
  id: string
  userId: string
  subjectId: string
  subjectName: string
  topicName: string
  topicId?: string
  status: PreparationTopicStatus
  progressPercent: number
  markedForRevision?: boolean
  bookmarked?: boolean
  bookmarkedAt?: string
  notes?: string
  revisionNotes?: string
  lastStudiedAt?: string
  lastCompletedAt?: string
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
