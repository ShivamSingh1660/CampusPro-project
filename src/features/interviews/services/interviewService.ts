import { applicationService } from "@/features/applications/services/applicationService"
import { applicationTrackerService } from "@/features/applications/services/applicationTrackerService"
import type { UpdateApplicationInput } from "@/features/applications/types/application"
import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import {
  interviewChecklistRepository,
  type InterviewChecklistRepository,
} from "@/features/interviews/services/interviewChecklistRepository"
import {
  interviewPracticeRepository,
  type InterviewPracticeRepository,
  type SavePracticeInput,
} from "@/features/interviews/services/interviewPracticeRepository"
import type {
  InterviewChecklistRecord,
  InterviewPrepQuestion,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import { deriveScheduledInterviews } from "@/features/interviews/utils/interviewCalculations"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class InterviewService {
  private readonly practiceRepo: InterviewPracticeRepository
  private readonly checklistRepo: InterviewChecklistRepository

  constructor(
    practiceRepo: InterviewPracticeRepository,
    checklistRepo: InterviewChecklistRepository
  ) {
    this.practiceRepo = practiceRepo
    this.checklistRepo = checklistRepo
  }

  getQuestionsCatalog(): InterviewPrepQuestion[] {
    return INTERVIEW_PREP_QUESTIONS
  }

  async getInterviewHubWorkspace(userId = getCurrentUserContext().id): Promise<{
    questions: InterviewPrepQuestion[]
    practiceRecords: QuestionPracticeRecord[]
    checklists: InterviewChecklistRecord[]
    scheduled: ReturnType<typeof deriveScheduledInterviews>["scheduled"]
    upcoming: ReturnType<typeof deriveScheduledInterviews>["upcoming"]
    completed: ReturnType<typeof deriveScheduledInterviews>["completed"]
    awaitingSchedule: ReturnType<typeof deriveScheduledInterviews>["awaitingSchedule"]
  }> {
    const [trackerData, practiceRecords, checklists] = await Promise.all([
      applicationTrackerService.loadTrackerWorkspace(userId),
      this.practiceRepo.getAllByUser(userId),
      this.checklistRepo.getAllByUser(userId),
    ])

    const derived = deriveScheduledInterviews(trackerData.tracked)

    return {
      questions: INTERVIEW_PREP_QUESTIONS,
      practiceRecords,
      checklists,
      ...derived,
    }
  }

  /**
   * Updates scheduled interview details directly on the underlying Application record
   * so Application Tracker and Interview Hub never diverge.
   */
  async updateScheduledInterview(
    applicationId: string,
    patch: UpdateApplicationInput,
    userId = getCurrentUserContext().id
  ) {
    return applicationService.updateApplication(applicationId, patch, userId)
  }

  async saveQuestionPractice(
    input: Omit<SavePracticeInput, "userId">,
    userId = getCurrentUserContext().id
  ): Promise<QuestionPracticeRecord> {
    return this.practiceRepo.upsert({
      ...input,
      userId,
    })
  }

  async setQuestionBookmarked(
    questionId: string,
    bookmarked: boolean,
    userId = getCurrentUserContext().id
  ): Promise<QuestionPracticeRecord> {
    return this.practiceRepo.setBookmarked(userId, questionId, bookmarked)
  }

  async toggleChecklistItem(
    applicationId: string,
    itemKey: string,
    userId = getCurrentUserContext().id
  ): Promise<InterviewChecklistRecord> {
    return this.checklistRepo.toggleItem(applicationId, itemKey, userId)
  }
}

export const interviewService = new InterviewService(
  interviewPracticeRepository,
  interviewChecklistRepository
)
