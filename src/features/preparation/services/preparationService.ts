import {
  preparationProgressRepository,
  type PreparationProgressRepository,
} from "@/features/analytics/services/preparationProgressRepository"
import type {
  PreparationProgressRecord,
  PreparationTopicStatus,
} from "@/features/analytics/types/analytics"
import {
  PREPARATION_SUBJECTS,
  PREPARATION_TOPICS,
  type PreparationSubject,
  type PreparationTopic,
} from "@/features/preparation/data/preparationSyllabus"
import { findProgressRecordForTopic } from "@/features/preparation/utils/preparationCalculations"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export interface UpdateTopicProgressParams {
  topic: PreparationTopic
  subject: PreparationSubject
  status: PreparationTopicStatus
  progressPercent: number
  markedForRevision?: boolean
  notes?: string
  revisionNotes?: string
}

export class PreparationService {
  private readonly repo: PreparationProgressRepository

  constructor(repo: PreparationProgressRepository) {
    this.repo = repo
  }

  getSubjects(): PreparationSubject[] {
    return PREPARATION_SUBJECTS
  }

  getTopics(): PreparationTopic[] {
    return PREPARATION_TOPICS
  }

  getSubjectById(subjectId: string): PreparationSubject | null {
    return PREPARATION_SUBJECTS.find((s) => s.id === subjectId) ?? null
  }

  getTopicsBySubject(subjectId: string): PreparationTopic[] {
    return PREPARATION_TOPICS.filter((t) => t.subjectId === subjectId)
  }

  async getUserProgress(
    userId = getCurrentUserContext().id
  ): Promise<PreparationProgressRecord[]> {
    return this.repo.getAllByUser(userId)
  }

  async saveTopicProgress(
    params: UpdateTopicProgressParams,
    userId = getCurrentUserContext().id
  ): Promise<PreparationProgressRecord> {
    return this.repo.upsertTopicProgress({
      userId,
      subjectId: params.subject.id,
      subjectName: params.subject.name,
      topicId: params.topic.id,
      topicName: params.topic.name,
      status: params.status,
      progressPercent: params.progressPercent,
      markedForRevision: params.markedForRevision,
      notes: params.notes,
      revisionNotes: params.revisionNotes,
    })
  }

  async toggleTopicRevision(
    topic: PreparationTopic,
    subject: PreparationSubject,
    records: PreparationProgressRecord[],
    userId = getCurrentUserContext().id
  ): Promise<PreparationProgressRecord> {
    const existing = findProgressRecordForTopic(topic, records)
    return this.repo.upsertTopicProgress({
      userId,
      subjectId: subject.id,
      subjectName: subject.name,
      topicId: topic.id,
      topicName: topic.name,
      status: existing?.status ?? "not_started",
      progressPercent: existing?.progressPercent ?? 0,
      markedForRevision: !(existing?.markedForRevision ?? false),
      notes: existing?.notes,
      revisionNotes: existing?.revisionNotes,
    })
  }

  async setTopicBookmarked(
    topic: PreparationTopic,
    subject: PreparationSubject,
    bookmarked: boolean,
    userId = getCurrentUserContext().id
  ): Promise<PreparationProgressRecord> {
    return this.repo.setTopicBookmarked({
      userId,
      subjectId: subject.id,
      subjectName: subject.name,
      topicId: topic.id,
      topicName: topic.name,
      bookmarked,
    })
  }
}

export const preparationService = new PreparationService(
  preparationProgressRepository
)
