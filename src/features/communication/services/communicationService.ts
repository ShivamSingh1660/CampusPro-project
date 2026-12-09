import { COMMUNICATION_EXERCISES } from "@/features/communication/data/communicationExercises"
import {
  communicationRepository,
  type CommunicationRepository,
} from "@/features/communication/services/communicationRepository"
import type {
  CommunicationExerciseDefinition,
  CommunicationWorkspaceRecord,
  SelfIntroSections,
} from "@/features/communication/types/communication"
import { getHrCommunicationQuestions } from "@/features/communication/utils/communicationCalculations"
import {
  interviewPracticeRepository,
  type InterviewPracticeRepository,
} from "@/features/interviews/services/interviewPracticeRepository"
import type {
  InterviewPrepQuestion,
  PracticeStatus,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import {
  profileRepository,
  type ProfileRepository,
} from "@/features/profile/services/profileRepository"
import type { UserProfile } from "@/features/profile/types/profile"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class CommunicationService {
  private readonly commRepo: CommunicationRepository
  private readonly practiceRepo: InterviewPracticeRepository
  private readonly profileRepo: ProfileRepository

  constructor(
    commRepo: CommunicationRepository,
    practiceRepo: InterviewPracticeRepository,
    profileRepo: ProfileRepository
  ) {
    this.commRepo = commRepo
    this.practiceRepo = practiceRepo
    this.profileRepo = profileRepo
  }

  getQuestionsCatalog(): InterviewPrepQuestion[] {
    return getHrCommunicationQuestions()
  }

  getExercisesCatalog(): CommunicationExerciseDefinition[] {
    return COMMUNICATION_EXERCISES
  }

  async loadWorkspace(userId = getCurrentUserContext().id): Promise<{
    questions: InterviewPrepQuestion[]
    practiceRecords: QuestionPracticeRecord[]
    workspace: CommunicationWorkspaceRecord
    exercises: CommunicationExerciseDefinition[]
    profile: UserProfile
  }> {
    const [practiceRecords, workspace, profile] = await Promise.all([
      this.practiceRepo.getAllByUser(userId),
      this.commRepo.getByUser(userId),
      this.profileRepo.getByUserId(userId),
    ])

    return {
      questions: this.getQuestionsCatalog(),
      practiceRecords,
      workspace,
      exercises: COMMUNICATION_EXERCISES,
      profile,
    }
  }

  /**
   * Reuses the shared InterviewPracticeRepository so saved answers and statuses
   * stay 100% synchronized with the Interview Preparation Hub (/interviews).
   */
  async saveQuestionPractice(
    input: { questionId: string; answer: string; status: PracticeStatus },
    userId = getCurrentUserContext().id
  ): Promise<QuestionPracticeRecord> {
    return this.practiceRepo.upsert({
      userId,
      questionId: input.questionId,
      answer: input.answer,
      status: input.status,
    })
  }

  async setQuestionBookmarked(
    questionId: string,
    bookmarked: boolean,
    userId = getCurrentUserContext().id
  ): Promise<QuestionPracticeRecord> {
    return this.practiceRepo.setBookmarked(userId, questionId, bookmarked)
  }

  async saveSelfIntroduction(
    sections: SelfIntroSections,
    userId = getCurrentUserContext().id
  ): Promise<CommunicationWorkspaceRecord> {
    return this.commRepo.saveSelfIntroduction(userId, sections)
  }

  async syncSelfIntroToHrQuestion(
    assembledText: string,
    userId = getCurrentUserContext().id
  ): Promise<QuestionPracticeRecord> {
    const existingList = await this.practiceRepo.getAllByUser(userId)
    const existing = existingList.find((r) => r.questionId === "prep_hr_1")
    return this.practiceRepo.upsert({
      userId,
      questionId: "prep_hr_1",
      answer: assembledText,
      status: existing?.status ?? "Not Started",
    })
  }

  async saveExercise(
    input: { exerciseId: string; responseDraft: string; completed: boolean },
    userId = getCurrentUserContext().id
  ): Promise<CommunicationWorkspaceRecord> {
    return this.commRepo.saveExercise(userId, input)
  }
}

export const communicationService = new CommunicationService(
  communicationRepository,
  interviewPracticeRepository,
  profileRepository
)
