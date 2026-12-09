import { COMMUNICATION_EXERCISES } from "@/features/communication/data/communicationExercises"
import type {
  CommunicationWorkspaceRecord,
  SelfIntroSectionKey,
  SelfIntroSections,
} from "@/features/communication/types/communication"
import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import {
  HR_COMMUNICATION_CATEGORIES,
  type HrCommunicationCategory,
  type InterviewPrepQuestion,
  type QuestionPracticeRecord,
} from "@/features/interviews/types/interview"

export interface HrCategoryProgressStat {
  category: HrCommunicationCategory
  totalQuestions: number
  practicedCount: number
  needsImprovementCount: number
  savedAnswersCount: number
  completionPercent: number
}

export interface CommunicationAnalyticsSummary {
  hasRecordedData: boolean
  totalHrBehavioralQuestions: number
  totalPracticedCount: number
  needsImprovementCount: number
  savedAnswersCount: number
  hrQuestionsTotal: number
  hrQuestionsPracticedCount: number
  behavioralQuestionsTotal: number
  behavioralQuestionsPracticedCount: number
  exercisesTotal: number
  exercisesCompletedCount: number
  exercisesDraftsCount: number
  exercisesCompletionPercent: number
  selfIntroCompletedSections: number
  selfIntroTotalSections: number
  hasSelfIntro: boolean
  categoryProgress: HrCategoryProgressStat[]
  recentPracticeItems: Array<{
    id: string
    kind: "question" | "exercise" | "self_intro"
    title: string
    statusLabel: string
    updatedAt: string
  }>
}

const QUESTION_TO_DEFAULT_CATEGORY: Record<string, HrCommunicationCategory> = {
  prep_hr_1: "Self Introduction",
  prep_hr_2: "Strengths and Weaknesses",
  prep_hr_3: "Company and Role Fit",
  prep_hr_4: "Company and Role Fit",
  prep_hr_5: "Career Goals",
  prep_hr_6: "Behavioral Questions",
  prep_hr_sit_1: "Situational Questions",
  prep_beh_team_1: "Teamwork",
  prep_beh_lead_1: "Leadership",
  prep_beh_prob_1: "Problem Solving",
  prep_beh_conf_1: "Conflict Resolution",
  prep_beh_adap_1: "Behavioral Questions",
}

export function resolveQuestionHrCategory(
  question: InterviewPrepQuestion
): HrCommunicationCategory {
  if (question.hrCategory) return question.hrCategory
  return QUESTION_TO_DEFAULT_CATEGORY[question.id] ?? "Behavioral Questions"
}

export function getHrCommunicationQuestions(
  catalog: InterviewPrepQuestion[] = INTERVIEW_PREP_QUESTIONS
): InterviewPrepQuestion[] {
  return catalog.filter(
    (q) => q.section === "HR" || q.section === "Behavioral"
  )
}

export function assembleSelfIntroductionText(sections: SelfIntroSections): string {
  const orderedKeys: SelfIntroSectionKey[] = [
    "greetingAndName",
    "education",
    "technicalSkills",
    "projectsAndAchievements",
    "strengths",
    "careerObjective",
  ]
  return orderedKeys
    .map((key) => sections[key].trim())
    .filter((part) => part.length > 0)
    .join(" ")
}

export function countCompletedSelfIntroSections(sections: SelfIntroSections): number {
  return Object.values(sections).filter((val) => val.trim().length > 0).length
}

export function computeCommunicationAnalyticsSummary(params: {
  practiceRecords: QuestionPracticeRecord[]
  workspace: CommunicationWorkspaceRecord
  catalog?: InterviewPrepQuestion[]
}): CommunicationAnalyticsSummary {
  const hrQuestions = getHrCommunicationQuestions(params.catalog)
  const hrQuestionIds = new Set(hrQuestions.map((q) => q.id))
  const questionById = new Map(hrQuestions.map((q) => [q.id, q]))

  // Filter strictly to HR + Behavioral practice records from shared repository
  const relevantPractice = params.practiceRecords.filter((rec) =>
    hrQuestionIds.has(rec.questionId)
  )
  const recordByQuestionId = new Map(
    relevantPractice.map((rec) => [rec.questionId, rec])
  )

  const hrOnly = hrQuestions.filter((q) => q.section === "HR")
  const behavioralOnly = hrQuestions.filter((q) => q.section === "Behavioral")

  const hrQuestionsPracticedCount = hrOnly.filter(
    (q) => recordByQuestionId.get(q.id)?.status === "Practiced"
  ).length
  const behavioralQuestionsPracticedCount = behavioralOnly.filter(
    (q) => recordByQuestionId.get(q.id)?.status === "Practiced"
  ).length

  const totalPracticedCount =
    hrQuestionsPracticedCount + behavioralQuestionsPracticedCount
  const needsImprovementCount = relevantPractice.filter(
    (rec) => rec.status === "Needs Improvement"
  ).length
  const savedAnswersCount = relevantPractice.filter(
    (rec) => rec.answer.trim().length > 0
  ).length

  const categoryProgress: HrCategoryProgressStat[] = HR_COMMUNICATION_CATEGORIES.map(
    (category) => {
      const catQuestions = hrQuestions.filter(
        (q) => resolveQuestionHrCategory(q) === category
      )
      let practiced = 0
      let needsImp = 0
      let saved = 0
      for (const q of catQuestions) {
        const rec = recordByQuestionId.get(q.id)
        if (!rec) continue
        if (rec.status === "Practiced") practiced++
        if (rec.status === "Needs Improvement") needsImp++
        if (rec.answer.trim().length > 0) saved++
      }
      const total = catQuestions.length
      return {
        category,
        totalQuestions: total,
        practicedCount: practiced,
        needsImprovementCount: needsImp,
        savedAnswersCount: saved,
        completionPercent: total > 0 ? Math.round((practiced / total) * 100) : 0,
      }
    }
  )

  const exercisesTotal = COMMUNICATION_EXERCISES.length
  const exercisesCompletedCount = params.workspace.exercises.filter(
    (ex) => ex.completed
  ).length
  const exercisesDraftsCount = params.workspace.exercises.filter(
    (ex) => ex.responseDraft.trim().length > 0
  ).length
  const exercisesCompletionPercent =
    exercisesTotal > 0
      ? Math.round((exercisesCompletedCount / exercisesTotal) * 100)
      : 0

  const selfIntroCompletedSections = countCompletedSelfIntroSections(
    params.workspace.selfIntro.sections
  )
  const selfIntroTotalSections = 6
  const hasSelfIntro = selfIntroCompletedSections > 0

  const exerciseLookup = new Map(COMMUNICATION_EXERCISES.map((e) => [e.id, e]))
  const recentItems: CommunicationAnalyticsSummary["recentPracticeItems"] = []

  for (const rec of relevantPractice) {
    if (rec.status === "Not Started" && rec.answer.trim().length === 0) continue
    const q = questionById.get(rec.questionId)
    recentItems.push({
      id: `comm_q_${rec.id}`,
      kind: "question",
      title: q ? q.question : rec.questionId,
      statusLabel:
        rec.status === "Not Started" ? "Draft Saved" : rec.status,
      updatedAt: rec.updatedAt,
    })
  }

  for (const ex of params.workspace.exercises) {
    if (!ex.completed && ex.responseDraft.trim().length === 0) continue
    const def = exerciseLookup.get(ex.exerciseId)
    recentItems.push({
      id: `comm_ex_${ex.id}`,
      kind: "exercise",
      title: def ? def.title : ex.exerciseId,
      statusLabel: ex.completed ? "Completed" : "Draft Saved",
      updatedAt: ex.updatedAt,
    })
  }

  if (hasSelfIntro) {
    recentItems.push({
      id: `comm_intro_${params.workspace.userId}`,
      kind: "self_intro",
      title: "Self Introduction Builder",
      statusLabel: `${selfIntroCompletedSections}/${selfIntroTotalSections} sections`,
      updatedAt: params.workspace.selfIntro.updatedAt,
    })
  }

  recentItems.sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  )

  const hasRecordedData =
    relevantPractice.some(
      (r) => r.status !== "Not Started" || r.answer.trim().length > 0
    ) ||
    exercisesCompletedCount > 0 ||
    exercisesDraftsCount > 0 ||
    hasSelfIntro

  return {
    hasRecordedData,
    totalHrBehavioralQuestions: hrQuestions.length,
    totalPracticedCount,
    needsImprovementCount,
    savedAnswersCount,
    hrQuestionsTotal: hrOnly.length,
    hrQuestionsPracticedCount,
    behavioralQuestionsTotal: behavioralOnly.length,
    behavioralQuestionsPracticedCount,
    exercisesTotal,
    exercisesCompletedCount,
    exercisesDraftsCount,
    exercisesCompletionPercent,
    selfIntroCompletedSections,
    selfIntroTotalSections,
    hasSelfIntro,
    categoryProgress,
    recentPracticeItems: recentItems.slice(0, 8),
  }
}
