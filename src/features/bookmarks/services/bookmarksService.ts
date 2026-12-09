import { codingProgressRepository } from "@/features/analytics/services/codingProgressRepository"
import { preparationProgressRepository } from "@/features/analytics/services/preparationProgressRepository"
import type {
  BookmarkCategory,
  UnifiedBookmarkItem,
} from "@/features/bookmarks/types/bookmark"
import { assembleUnifiedBookmarks } from "@/features/bookmarks/utils/bookmarkCalculations"
import { companyPrepRepository } from "@/features/companies/services/companyPrepRepository"
import { buildCompanyCatalogFromJobs } from "@/features/companies/utils/companyCalculations"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import { savedJobRepository } from "@/features/jobs/services/savedJobRepository"
import {
  PREPARATION_SUBJECTS,
  PREPARATION_TOPICS,
} from "@/features/preparation/data/preparationSyllabus"
import { MOCK_PROBLEMS } from "@/lib/mock-problems"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

/**
 * Aggregates bookmarks directly from each domain's canonical repository
 * without duplicating bookmark tables in storage.
 */
export class BookmarksService {
  async getAllSavedItems(
    userId = getCurrentUserContext().id
  ): Promise<UnifiedBookmarkItem[]> {
    const [
      jobs,
      savedJobs,
      companyPreps,
      prepRecords,
      interviewPracticeRecords,
      codingRecords,
    ] = await Promise.all([
      jobRepository.getAll(),
      savedJobRepository.getAllByUser(userId),
      companyPrepRepository.getAllByUser(userId),
      preparationProgressRepository.getAllByUser(userId),
      interviewPracticeRepository.getAllByUser(userId),
      codingProgressRepository.getAllByUser(userId),
    ])

    const companies = buildCompanyCatalogFromJobs(jobs)

    return assembleUnifiedBookmarks({
      jobs,
      savedJobs,
      companies,
      companyPreps,
      prepRecords,
      interviewPracticeRecords,
      codingRecords,
    })
  }

  async removeBookmark(
    category: BookmarkCategory,
    sourceId: string,
    userId = getCurrentUserContext().id
  ): Promise<void> {
    if (category === "job") {
      await savedJobRepository.unsave(sourceId, userId)
      return
    }

    if (category === "company") {
      await companyPrepRepository.setBookmarked(userId, sourceId, false)
      return
    }

    if (category === "preparation") {
      const topic = PREPARATION_TOPICS.find(
        (t) => t.id === sourceId || t.name === sourceId
      )
      if (!topic) return
      const subject = PREPARATION_SUBJECTS.find((s) => s.id === topic.subjectId)
      if (!subject) return
      await preparationProgressRepository.setTopicBookmarked({
        userId,
        subjectId: subject.id,
        subjectName: subject.name,
        topicId: topic.id,
        topicName: topic.name,
        bookmarked: false,
      })
      return
    }

    if (category === "interview") {
      await interviewPracticeRepository.setBookmarked(userId, sourceId, false)
      return
    }

    if (category === "coding") {
      const numericId = Number(sourceId)
      const problem = MOCK_PROBLEMS.find((p) => p.id === numericId)
      if (!problem) return
      await codingProgressRepository.setBookmarked(
        userId,
        {
          problemId: problem.id,
          slug: problem.slug,
          title: problem.title,
          difficulty: problem.difficulty,
          topics: problem.topics,
        },
        false
      )
    }
  }
}

export const bookmarksService = new BookmarksService()
