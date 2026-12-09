import { applicationService } from "@/features/applications/services/applicationService"
import { aptitudeProgressRepository } from "@/features/analytics/services/aptitudeProgressRepository"
import { codingProgressRepository } from "@/features/analytics/services/codingProgressRepository"
import { preparationProgressRepository } from "@/features/analytics/services/preparationProgressRepository"
import type {
  AptitudeSessionRecord,
  CodingProblemRecord,
} from "@/features/analytics/types/analytics"
import {
  buildFullAnalyticsReport,
  type FullAnalyticsReport,
} from "@/features/analytics/utils/analyticsCalculations"
import { interviewChecklistRepository } from "@/features/interviews/services/interviewChecklistRepository"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import { communicationRepository } from "@/features/communication/services/communicationRepository"
import { companyPrepRepository } from "@/features/companies/services/companyPrepRepository"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import { savedJobRepository } from "@/features/jobs/services/savedJobRepository"
import { profileRepository } from "@/features/profile/services/profileRepository"
import { MOCK_PROBLEMS, type Problem } from "@/lib/mock-problems"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export const analyticsService = {
  async getAnalyticsReport(
    userId = getCurrentUserContext().id,
    nowMs = Date.now()
  ): Promise<FullAnalyticsReport> {
    const [
      jobs,
      savedJobs,
      applications,
      practiceRecords,
      checklists,
      profile,
      codingRecords,
      aptitudeSessions,
      preparationRecords,
      communicationWorkspace,
      companyPrepRecords,
    ] = await Promise.all([
      jobRepository.getAll(),
      savedJobRepository.getAllByUser(userId),
      applicationService.getUserApplications(userId),
      interviewPracticeRepository.getAllByUser(userId),
      interviewChecklistRepository.getAllByUser(userId),
      profileRepository.getByUserId(userId),
      codingProgressRepository.getAllByUser(userId),
      aptitudeProgressRepository.getAllByUser(userId),
      preparationProgressRepository.getAllByUser(userId),
      communicationRepository.getByUser(userId),
      companyPrepRepository.getAllByUser(userId),
    ])

    return buildFullAnalyticsReport({
      jobs,
      savedJobs,
      applications,
      practiceRecords,
      checklists,
      profile,
      catalogProblems: MOCK_PROBLEMS,
      codingRecords,
      aptitudeSessions,
      preparationRecords,
      communicationWorkspace,
      companyPrepRecords,
      nowMs,
    })
  },
}

export const codingProgressService = {
  async getUserRecords(
    userId = getCurrentUserContext().id
  ): Promise<CodingProblemRecord[]> {
    return codingProgressRepository.getAllByUser(userId)
  },

  async recordSolvedToggle(
    problem: Problem,
    nextSolved: boolean,
    userId = getCurrentUserContext().id
  ): Promise<CodingProblemRecord> {
    return codingProgressRepository.recordAction({
      userId,
      problemId: problem.id,
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      topics: problem.topics,
      action: nextSolved ? "solved" : "unsolved",
    })
  },

  async recordCodeAttempt(
    problem: Problem,
    action: "run" | "submitted",
    userId = getCurrentUserContext().id
  ): Promise<CodingProblemRecord> {
    return codingProgressRepository.recordAction({
      userId,
      problemId: problem.id,
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      topics: problem.topics,
      action,
    })
  },

  async setProblemBookmarked(
    problem: Problem,
    bookmarked: boolean,
    userId = getCurrentUserContext().id
  ): Promise<CodingProblemRecord> {
    return codingProgressRepository.setBookmarked(
      userId,
      {
        problemId: problem.id,
        slug: problem.slug,
        title: problem.title,
        difficulty: problem.difficulty,
        topics: problem.topics,
      },
      bookmarked
    )
  },
}

export const aptitudeProgressService = {
  async getUserSessions(
    userId = getCurrentUserContext().id
  ): Promise<AptitudeSessionRecord[]> {
    return aptitudeProgressRepository.getAllByUser(userId)
  },

  async recordCompletedSession(
    input: Omit<AptitudeSessionRecord, "id" | "userId" | "completedAt">,
    userId = getCurrentUserContext().id
  ): Promise<AptitudeSessionRecord> {
    return aptitudeProgressRepository.recordSession({
      ...input,
      userId,
      completedAt: new Date().toISOString(),
    })
  },
}
