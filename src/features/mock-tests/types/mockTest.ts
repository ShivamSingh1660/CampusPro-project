import type { MockTestDifficulty } from "@/features/analytics/types/analytics"
import type { AptitudeCategory } from "@/lib/mock-aptitude"

export type MockTestCategoryId =
  | "Quantitative Aptitude"
  | "Logical Reasoning"
  | "Verbal Ability"
  | "Programming Fundamentals"
  | "OOP"
  | "DBMS"
  | "Operating Systems"
  | "Computer Networks"
  | "Data Structures and Algorithms"
  | "Mixed Placement Assessment"

export interface MockTestQuestion {
  id: number
  category: AptitudeCategory
  topic: string
  difficulty: Exclude<MockTestDifficulty, "Mixed">
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface MockTestCategoryDefinition {
  id: MockTestCategoryId
  name: string
  description: string
  availableQuestionCount: number
  supportedDifficulties: MockTestDifficulty[]
  limitationNote?: string
  studyRoute?: string
}

export interface ActiveMockTestSession {
  id: string
  userId: string
  category: MockTestCategoryId
  testName: string
  difficulty: MockTestDifficulty
  questionIds: number[]
  answers: Record<number, number>
  markedForReview: number[]
  currentIndex: number
  durationSeconds: number
  startedAtIso: string
  expiresAtMs: number
  submitted: boolean
}

export interface StartMockTestConfig {
  category: MockTestCategoryId
  difficulty: MockTestDifficulty
  questionCount: number
  durationMinutes: number
}
