import type { PreparationProgressRecord } from "@/features/analytics/types/analytics"
import type {
  PreparationSubject,
  PreparationTopic,
} from "@/features/preparation/data/preparationSyllabus"

export interface SubjectPreparationSummary {
  subjectId: string
  subjectName: string
  totalTopics: number
  completedCount: number
  inProgressCount: number
  notStartedCount: number
  revisionCount: number
  completionPercentage: number
}

export interface OverallPreparationSummary {
  totalTopics: number
  completedCount: number
  inProgressCount: number
  notStartedCount: number
  revisionCount: number
  completionPercentage: number
  hasRecordedProgress: boolean
}

export function findProgressRecordForTopic(
  topic: PreparationTopic,
  records: PreparationProgressRecord[]
): PreparationProgressRecord | undefined {
  return records.find(
    (rec) =>
      rec.subjectId === topic.subjectId &&
      ((rec.topicId && rec.topicId === topic.id) || rec.topicName === topic.name)
  )
}

/**
 * Shared completion rule:
 * Completion percentage = Completed Topics / Total Topics * 100
 * Safely returns 0 when totalTopics === 0.
 */
export function calculateCompletionPercentage(
  completedCount: number,
  totalTopics: number
): number {
  if (totalTopics <= 0) return 0
  return Math.round((completedCount / totalTopics) * 100)
}

export function getSubjectPreparationSummary(
  subject: PreparationSubject,
  allTopics: PreparationTopic[],
  records: PreparationProgressRecord[]
): SubjectPreparationSummary {
  const subjectTopics = allTopics.filter((t) => t.subjectId === subject.id)
  let completedCount = 0
  let inProgressCount = 0
  let notStartedCount = 0
  let revisionCount = 0

  for (const topic of subjectTopics) {
    const rec = findProgressRecordForTopic(topic, records)
    const status = rec?.status ?? "not_started"
    if (status === "completed") completedCount++
    else if (status === "in_progress") inProgressCount++
    else notStartedCount++

    if (rec?.markedForRevision) revisionCount++
  }

  return {
    subjectId: subject.id,
    subjectName: subject.name,
    totalTopics: subjectTopics.length,
    completedCount,
    inProgressCount,
    notStartedCount,
    revisionCount,
    completionPercentage: calculateCompletionPercentage(
      completedCount,
      subjectTopics.length
    ),
  }
}

export function getOverallPreparationSummary(
  subjects: PreparationSubject[],
  topics: PreparationTopic[],
  records: PreparationProgressRecord[]
): OverallPreparationSummary {
  let completedCount = 0
  let inProgressCount = 0
  let notStartedCount = 0
  let revisionCount = 0

  for (const subject of subjects) {
    const subSummary = getSubjectPreparationSummary(subject, topics, records)
    completedCount += subSummary.completedCount
    inProgressCount += subSummary.inProgressCount
    notStartedCount += subSummary.notStartedCount
    revisionCount += subSummary.revisionCount
  }

  const totalTopics = topics.length

  return {
    totalTopics,
    completedCount,
    inProgressCount,
    notStartedCount,
    revisionCount,
    completionPercentage: calculateCompletionPercentage(completedCount, totalTopics),
    hasRecordedProgress: records.length > 0,
  }
}

export function getTopicsNeedingRevision(
  topics: PreparationTopic[],
  records: PreparationProgressRecord[]
): Array<{ topic: PreparationTopic; record: PreparationProgressRecord }> {
  const out: Array<{ topic: PreparationTopic; record: PreparationProgressRecord }> = []
  for (const topic of topics) {
    const rec = findProgressRecordForTopic(topic, records)
    if (rec?.markedForRevision) {
      out.push({ topic, record: rec })
    }
  }
  return out.sort(
    (a, b) => Date.parse(b.record.updatedAt) - Date.parse(a.record.updatedAt)
  )
}

export function getRecentPreparationActivity(
  records: PreparationProgressRecord[],
  limit = 6
): PreparationProgressRecord[] {
  return [...records]
    .filter((rec) => rec.status !== "not_started" || Boolean(rec.markedForRevision) || Boolean(rec.notes?.trim()))
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, limit)
}

export function getRecommendedTopicsForSkills(
  topics: PreparationTopic[],
  skillNames: string[]
): PreparationTopic[] {
  if (skillNames.length === 0) return []
  const normalizedSkills = skillNames.map((s) => s.trim().toLowerCase()).filter(Boolean)

  return topics.filter((topic) =>
    topic.relatedSkills.some((rel) => {
      const relLower = rel.toLowerCase()
      return normalizedSkills.some(
        (sk) => sk === relLower || sk.includes(relLower) || relLower.includes(sk)
      )
    })
  )
}
