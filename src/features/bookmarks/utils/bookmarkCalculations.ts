import type {
  CodingProblemRecord,
  PreparationProgressRecord,
} from "@/features/analytics/types/analytics"
import type {
  BookmarkCategory,
  BookmarkCategoryFilter,
  BookmarkSortOption,
  BookmarksAnalyticsSummary,
  UnifiedBookmarkItem,
} from "@/features/bookmarks/types/bookmark"
import type {
  CompanyCatalogProfile,
  UserCompanyPrepRecord,
} from "@/features/companies/types/company"
import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import type { QuestionPracticeRecord } from "@/features/interviews/types/interview"
import type { Job, SavedJob } from "@/features/jobs/types/job"
import { PREPARATION_SUBJECTS, PREPARATION_TOPICS } from "@/features/preparation/data/preparationSyllabus"
import { formatCompensation } from "@/shared/utils/formatters"

export function assembleUnifiedBookmarks(params: {
  jobs: Job[]
  savedJobs: SavedJob[]
  companies: CompanyCatalogProfile[]
  companyPreps: UserCompanyPrepRecord[]
  prepRecords: PreparationProgressRecord[]
  interviewPracticeRecords: QuestionPracticeRecord[]
  codingRecords: CodingProblemRecord[]
}): UnifiedBookmarkItem[] {
  const items: UnifiedBookmarkItem[] = []
  const seenIds = new Set<string>()

  const pushUnique = (item: UnifiedBookmarkItem) => {
    if (seenIds.has(item.id)) return
    seenIds.add(item.id)
    items.push(item)
  }

  // 1. Saved Jobs (from existing savedJobRepository + jobRepository)
  const jobById = new Map(params.jobs.map((j) => [j.id, j]))
  for (const saved of params.savedJobs) {
    const job = jobById.get(saved.jobId)
    if (!job || !job.isActive) continue
    pushUnique({
      id: `job::${job.id}`,
      category: "job",
      sourceId: job.id,
      title: job.title,
      subtitle: `${job.companyName} • ${job.location}`,
      metaBadges: [
        job.employmentType,
        job.workMode,
        formatCompensation(
          job.salaryMin,
          job.salaryMax,
          job.currency,
          job.employmentType
        ),
      ],
      savedAt: saved.savedAt,
      href: "/jobs",
    })
  }

  // 2. Saved Companies (from existing companyPrepRepository)
  const companyById = new Map(params.companies.map((c) => [c.companyId, c]))
  for (const prep of params.companyPreps) {
    if (!prep.bookmarked) continue
    const company = companyById.get(prep.companyId)
    if (!company) continue
    pushUnique({
      id: `company::${company.companyId}`,
      category: "company",
      sourceId: company.companyId,
      title: company.companyName,
      subtitle: `${company.industry} • ${company.activeJobs.length} active role(s)`,
      metaBadges: [prep.status, ...company.requiredSkills.slice(0, 2)],
      savedAt: prep.bookmarkedAt || prep.updatedAt,
      href: `/companies/${company.companyId}`,
    })
  }

  // 3. Saved Preparation Topics (from preparationProgressRepository)
  const subjectById = new Map(PREPARATION_SUBJECTS.map((s) => [s.id, s]))
  const topicById = new Map(PREPARATION_TOPICS.map((t) => [t.id, t]))
  for (const rec of params.prepRecords) {
    if (!rec.bookmarked) continue
    const topicId = rec.topicId || rec.topicName
    const topic = rec.topicId ? topicById.get(rec.topicId) : undefined
    const subject = subjectById.get(rec.subjectId)
    pushUnique({
      id: `preparation::${topicId}`,
      category: "preparation",
      sourceId: topicId,
      title: topic?.name ?? rec.topicName,
      subtitle: subject?.name ?? rec.subjectName,
      metaBadges: [
        rec.status === "completed"
          ? "Completed"
          : rec.status === "in_progress"
          ? `${rec.progressPercent}% In Progress`
          : "Not Started",
        ...(rec.markedForRevision ? ["Revision"] : []),
      ],
      savedAt: rec.bookmarkedAt || rec.updatedAt,
      href: `/preparation/${rec.subjectId}`,
    })
  }

  // 4. Saved Interview Questions (from interviewPracticeRepository)
  const questionById = new Map(
    INTERVIEW_PREP_QUESTIONS.map((q) => [q.id, q])
  )
  for (const rec of params.interviewPracticeRecords) {
    if (!rec.bookmarked) continue
    const q = questionById.get(rec.questionId)
    if (!q) continue
    pushUnique({
      id: `interview::${q.id}`,
      category: "interview",
      sourceId: q.id,
      title: q.question,
      subtitle: `${q.section} Interview • ${q.topic}`,
      metaBadges: [q.difficulty, rec.status],
      savedAt: rec.bookmarkedAt || rec.updatedAt,
      href:
        q.section === "HR" || q.section === "Behavioral"
          ? "/communication"
          : "/interviews",
    })
  }

  // 5. Saved Coding Problems (from codingProgressRepository)
  for (const rec of params.codingRecords) {
    if (!rec.bookmarked) continue
    pushUnique({
      id: `coding::${rec.problemId}`,
      category: "coding",
      sourceId: String(rec.problemId),
      title: `${rec.problemId}. ${rec.title}`,
      subtitle: rec.topics.join(", "),
      metaBadges: [rec.difficulty, rec.solved ? "Solved" : "Unsolved"],
      savedAt: rec.bookmarkedAt || rec.updatedAt,
      href: `/coding/${rec.slug}`,
    })
  }

  return sortBookmarks(items, "recent")
}

export function sortBookmarks(
  items: UnifiedBookmarkItem[],
  sortBy: BookmarkSortOption
): UnifiedBookmarkItem[] {
  return [...items].sort((a, b) => {
    if (sortBy === "alphabetical") {
      return a.title.localeCompare(b.title)
    }
    const diff = Date.parse(b.savedAt) - Date.parse(a.savedAt)
    if (!Number.isNaN(diff) && diff !== 0) return diff
    return a.title.localeCompare(b.title)
  })
}

export function filterAndSortBookmarks(
  items: UnifiedBookmarkItem[],
  filters: {
    category: BookmarkCategoryFilter
    search: string
    sortBy: BookmarkSortOption
  }
): UnifiedBookmarkItem[] {
  const query = filters.search.trim().toLowerCase()
  const filtered = items.filter((item) => {
    if (filters.category !== "all" && item.category !== filters.category) {
      return false
    }
    if (query) {
      const matches =
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.metaBadges.some((b) => b.toLowerCase().includes(query))
      if (!matches) return false
    }
    return true
  })

  return sortBookmarks(filtered, filters.sortBy)
}

export function computeBookmarksSummary(
  items: UnifiedBookmarkItem[]
): BookmarksAnalyticsSummary {
  const countsByCategory: Record<BookmarkCategory, number> = {
    job: 0,
    company: 0,
    preparation: 0,
    interview: 0,
    coding: 0,
  }

  for (const item of items) {
    countsByCategory[item.category]++
  }

  const recentlySavedItems = sortBookmarks(items, "recent").slice(0, 5)

  return {
    totalSaved: items.length,
    countsByCategory,
    recentlySavedItems,
  }
}
