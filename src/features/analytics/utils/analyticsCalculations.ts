import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { Application, ApplicationStatus } from "@/features/applications/types/application"
import {
  ALL_APPLICATION_STATUSES,
  getApplicationCountByStatus,
  getInterviewCount,
  getOfferRate,
  getRejectionRate,
  getTotalApplications,
} from "@/features/applications/utils/applicationCalculations"
import type {
  ActivityTimelineItem,
  AptitudeSessionRecord,
  CodingProblemRecord,
  PreparationProgressRecord,
} from "@/features/analytics/types/analytics"
import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import type {
  InterviewChecklistRecord,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import {
  deriveScheduledInterviews,
  getCompletedInterviewsCount,
  getNeedsImprovementQuestionsCount,
  getPendingPreparationCount,
  getPracticeCompletionPercentage,
  getPracticedQuestionsCount,
  getUpcomingInterviewsCount,
} from "@/features/interviews/utils/interviewCalculations"
import type { Job, SavedJob } from "@/features/jobs/types/job"
import {
  getTotalActiveOpportunities,
  getTotalSavedJobs,
} from "@/features/jobs/utils/jobCalculations"
import {
  PREPARATION_SUBJECTS,
  PREPARATION_TOPICS,
} from "@/features/preparation/data/preparationSyllabus"
import {
  getOverallPreparationSummary,
  getSubjectPreparationSummary,
} from "@/features/preparation/utils/preparationCalculations"
import {
  computeMockTestAnalyticsSummary,
  type MockTestAnalyticsSummary,
} from "@/features/mock-tests/utils/mockTestCalculations"
import { COMMUNICATION_EXERCISES } from "@/features/communication/data/communicationExercises"
import { createEmptyWorkspace } from "@/features/communication/services/communicationRepository"
import type { CommunicationWorkspaceRecord } from "@/features/communication/types/communication"
import {
  computeCommunicationAnalyticsSummary,
  countCompletedSelfIntroSections,
  type CommunicationAnalyticsSummary,
} from "@/features/communication/utils/communicationCalculations"
import type { UserCompanyPrepRecord } from "@/features/companies/types/company"
import {
  buildCompanyCatalogFromJobs,
  computeCompanyAnalyticsSummary,
  type CompanyAnalyticsSummary,
} from "@/features/companies/utils/companyCalculations"
import type { BookmarksAnalyticsSummary } from "@/features/bookmarks/types/bookmark"
import {
  assembleUnifiedBookmarks,
  computeBookmarksSummary,
} from "@/features/bookmarks/utils/bookmarkCalculations"
import type { UserProfile } from "@/features/profile/types/profile"
import { calculateProfileCompletion } from "@/features/profile/utils/profileCalculations"
import type { Difficulty, Problem } from "@/lib/mock-problems"

export interface PreparationSubjectSummary {
  subjectId: string
  subjectName: string
  completed: number
  inProgress: number
  notStarted: number
  progressPercent: number | null
}

export interface PreparationAnalyticsSummary {
  hasRecordedData: boolean
  overallProgressPercent: number | null
  completedCount: number
  inProgressCount: number
  notStartedCount: number
  subjectBreakdown: PreparationSubjectSummary[]
  recentlyCompleted: PreparationProgressRecord[]
  topicsNeedingAttention: PreparationProgressRecord[]
}

export interface CodingDifficultyStat {
  difficulty: Difficulty
  totalInCatalog: number
  attempted: number
  solved: number
}

export interface CodingTopicStat {
  topic: string
  totalInCatalog: number
  attempted: number
  solved: number
}

export interface CodingAnalyticsSummary {
  hasRecordedData: boolean
  totalCatalogProblems: number
  problemsAttempted: number
  problemsSolved: number
  totalSubmissions: number
  progressPercent: number | null
  accuracyPercentage: number | null
  difficultyBreakdown: CodingDifficultyStat[]
  topicPerformance: CodingTopicStat[]
  recentActivity: CodingProblemRecord[]
}

export interface AptitudeTopicPerformance {
  topic: string
  attempted: number
  correct: number
  incorrect: number
  accuracy: number
}

export interface AptitudeAnalyticsSummary {
  hasRecordedData: boolean
  sessionsCompleted: number
  questionsAttempted: number
  correctAnswers: number
  incorrectAnswers: number
  unansweredQuestions: number
  accuracyPercentage: number | null
  averageScorePercent: number | null
  topicPerformance: AptitudeTopicPerformance[]
  weakTopics: AptitudeTopicPerformance[]
  testHistory: AptitudeSessionRecord[]
}

export interface CareerAnalyticsSummary {
  totalOpportunities: number
  savedJobsCount: number
  totalApplications: number
  countByStatus: Record<ApplicationStatus, number>
  interviewCount: number
  offerCount: number
  offerRate: number
  rejectionRate: number
  upcomingInterviewsCount: number
  completedInterviewsCount: number
  pendingInterviewPrepCount: number
  interviewPracticePercent: number | null
  interviewPracticedCount: number
  interviewNeedsImprovementCount: number
  totalInterviewQuestions: number
}

export interface WeeklyActivityPoint {
  dateKey: string
  label: string
  count: number
}

export interface FullAnalyticsReport {
  overview: {
    preparationProgressPercent: number | null
    codingProgressPercent: number | null
    aptitudeAccuracyPercent: number | null
    totalApplications: number
    interviewCount: number
    interviewPrepPercent: number | null
    profileCompletionPercent: number
  }
  preparation: PreparationAnalyticsSummary
  coding: CodingAnalyticsSummary
  aptitude: AptitudeAnalyticsSummary
  mockTests: MockTestAnalyticsSummary
  communication: CommunicationAnalyticsSummary
  companies: CompanyAnalyticsSummary
  bookmarks: BookmarksAnalyticsSummary
  career: CareerAnalyticsSummary
  weeklyActivity: {
    hasActivity: boolean
    points: WeeklyActivityPoint[]
  }
  timeline: ActivityTimelineItem[]
}

export function computePreparationAnalytics(
  records: PreparationProgressRecord[]
): PreparationAnalyticsSummary {
  const overall = getOverallPreparationSummary(
    PREPARATION_SUBJECTS,
    PREPARATION_TOPICS,
    records
  )

  if (!overall.hasRecordedProgress) {
    return {
      hasRecordedData: false,
      overallProgressPercent: null,
      completedCount: 0,
      inProgressCount: 0,
      notStartedCount: overall.notStartedCount,
      subjectBreakdown: PREPARATION_SUBJECTS.map((subj) => {
        const sub = getSubjectPreparationSummary(subj, PREPARATION_TOPICS, [])
        return {
          subjectId: sub.subjectId,
          subjectName: sub.subjectName,
          completed: 0,
          inProgress: 0,
          notStarted: sub.totalTopics,
          progressPercent: null,
        }
      }),
      recentlyCompleted: [],
      topicsNeedingAttention: [],
    }
  }

  const subjectBreakdown: PreparationSubjectSummary[] = PREPARATION_SUBJECTS.map(
    (subj) => {
      const sub = getSubjectPreparationSummary(subj, PREPARATION_TOPICS, records)
      return {
        subjectId: sub.subjectId,
        subjectName: sub.subjectName,
        completed: sub.completedCount,
        inProgress: sub.inProgressCount,
        notStarted: sub.notStartedCount,
        progressPercent: sub.completionPercentage,
      }
    }
  )

  const recentlyCompleted = records
    .filter((r) => r.status === "completed")
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 5)

  const topicsNeedingAttention = records
    .filter(
      (r) =>
        Boolean(r.markedForRevision) ||
        (r.status !== "completed" && r.progressPercent < 50)
    )
    .sort((a, b) => a.progressPercent - b.progressPercent)
    .slice(0, 5)

  return {
    hasRecordedData: true,
    overallProgressPercent: overall.completionPercentage,
    completedCount: overall.completedCount,
    inProgressCount: overall.inProgressCount,
    notStartedCount: overall.notStartedCount,
    subjectBreakdown,
    recentlyCompleted,
    topicsNeedingAttention,
  }
}

export function computeCodingAnalytics(
  catalogProblems: Problem[],
  records: CodingProblemRecord[]
): CodingAnalyticsSummary {
  const byProblemId = new Map<number, CodingProblemRecord>()
  for (const rec of records) {
    byProblemId.set(rec.problemId, rec)
  }

  const attemptedRecords = records.filter(
    (r) => r.attemptsCount > 0 || r.solved
  )
  const solvedRecords = records.filter((r) => r.solved)
  const totalSubmissions = records.reduce((sum, r) => sum + r.attemptsCount, 0)

  const hasRecordedData = attemptedRecords.length > 0
  const totalCatalogProblems = catalogProblems.length

  const progressPercent =
    hasRecordedData && totalCatalogProblems > 0
      ? Math.round((solvedRecords.length / totalCatalogProblems) * 100)
      : null

  const accuracyPercentage =
    attemptedRecords.length > 0
      ? Math.round((solvedRecords.length / attemptedRecords.length) * 100)
      : null

  const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"]
  const difficultyBreakdown: CodingDifficultyStat[] = difficulties.map((diff) => {
    const inCatalog = catalogProblems.filter((p) => p.difficulty === diff)
    const attempted = inCatalog.filter((p) => {
      const rec = byProblemId.get(p.id)
      return Boolean(rec && (rec.attemptsCount > 0 || rec.solved))
    }).length
    const solved = inCatalog.filter((p) => Boolean(byProblemId.get(p.id)?.solved)).length
    return {
      difficulty: diff,
      totalInCatalog: inCatalog.length,
      attempted,
      solved,
    }
  })

  const topicMap = new Map<string, CodingTopicStat>()
  for (const prob of catalogProblems) {
    const rec = byProblemId.get(prob.id)
    const isAttempted = Boolean(rec && (rec.attemptsCount > 0 || rec.solved))
    const isSolved = Boolean(rec?.solved)

    for (const topic of prob.topics) {
      const current = topicMap.get(topic) ?? {
        topic,
        totalInCatalog: 0,
        attempted: 0,
        solved: 0,
      }
      current.totalInCatalog += 1
      if (isAttempted) current.attempted += 1
      if (isSolved) current.solved += 1
      topicMap.set(topic, current)
    }
  }

  const topicPerformance = Array.from(topicMap.values()).sort((a, b) => {
    if (b.attempted !== a.attempted) return b.attempted - a.attempted
    if (b.solved !== a.solved) return b.solved - a.solved
    return a.topic.localeCompare(b.topic)
  })

  const recentActivity = [...records]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 6)

  return {
    hasRecordedData,
    totalCatalogProblems,
    problemsAttempted: attemptedRecords.length,
    problemsSolved: solvedRecords.length,
    totalSubmissions,
    progressPercent,
    accuracyPercentage,
    difficultyBreakdown,
    topicPerformance,
    recentActivity,
  }
}

export function computeAptitudeAnalytics(
  allSessions: AptitudeSessionRecord[]
): AptitudeAnalyticsSummary {
  const sessions = allSessions.filter((s) => s.sessionKind !== "mock_test")
  if (sessions.length === 0) {
    return {
      hasRecordedData: false,
      sessionsCompleted: 0,
      questionsAttempted: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      unansweredQuestions: 0,
      accuracyPercentage: null,
      averageScorePercent: null,
      topicPerformance: [],
      weakTopics: [],
      testHistory: [],
    }
  }

  const questionsAttempted = sessions.reduce((sum, s) => sum + s.attempted, 0)
  const correctAnswers = sessions.reduce((sum, s) => sum + s.correct, 0)
  const incorrectAnswers = sessions.reduce((sum, s) => sum + s.incorrect, 0)
  const unansweredQuestions = sessions.reduce((sum, s) => sum + s.unanswered, 0)

  const accuracyPercentage =
    questionsAttempted > 0
      ? Math.round((correctAnswers / questionsAttempted) * 1000) / 10
      : null

  const totalScoreRatio = sessions.reduce(
    (sum, s) => sum + (s.totalQuestions > 0 ? (s.correct / s.totalQuestions) * 100 : 0),
    0
  )
  const averageScorePercent = Math.round((totalScoreRatio / sessions.length) * 10) / 10

  const topicAgg = new Map<string, { attempted: number; correct: number; incorrect: number }>()
  for (const session of sessions) {
    for (const item of session.topicBreakdown) {
      const existing = topicAgg.get(item.topic) ?? {
        attempted: 0,
        correct: 0,
        incorrect: 0,
      }
      existing.attempted += item.attempted
      existing.correct += item.correct
      existing.incorrect += item.incorrect
      topicAgg.set(item.topic, existing)
    }
  }

  const topicPerformance: AptitudeTopicPerformance[] = Array.from(topicAgg.entries())
    .map(([topic, stats]) => ({
      topic,
      attempted: stats.attempted,
      correct: stats.correct,
      incorrect: stats.incorrect,
      accuracy:
        stats.attempted > 0
          ? Math.round((stats.correct / stats.attempted) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)

  const weakTopics = topicPerformance.filter(
    (item) => item.attempted > 0 && item.accuracy < 60
  )

  const testHistory = [...sessions].sort(
    (a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)
  )

  return {
    hasRecordedData: true,
    sessionsCompleted: sessions.length,
    questionsAttempted,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    accuracyPercentage,
    averageScorePercent,
    topicPerformance,
    weakTopics,
    testHistory,
  }
}

export function computeCareerAnalytics(params: {
  jobs: Job[]
  savedJobs: SavedJob[]
  applications: Application[]
  trackedApplications: TrackedApplication[]
  practiceRecords: QuestionPracticeRecord[]
  checklists: InterviewChecklistRecord[]
  nowMs?: number
}): CareerAnalyticsSummary {
  const nowMs = params.nowMs ?? Date.now()
  const countByStatus = getApplicationCountByStatus(params.applications)
  const derived = deriveScheduledInterviews(params.trackedApplications, nowMs)
  const practicedCount = getPracticedQuestionsCount(params.practiceRecords)

  return {
    totalOpportunities: getTotalActiveOpportunities(params.jobs),
    savedJobsCount: getTotalSavedJobs(params.savedJobs, params.jobs),
    totalApplications: getTotalApplications(params.applications),
    countByStatus,
    interviewCount: getInterviewCount(params.applications),
    offerCount: countByStatus.Offer,
    offerRate: getOfferRate(params.applications, { excludeWithdrawn: true }),
    rejectionRate: getRejectionRate(params.applications, { excludeWithdrawn: true }),
    upcomingInterviewsCount: getUpcomingInterviewsCount(derived.scheduled, nowMs),
    completedInterviewsCount: getCompletedInterviewsCount(derived.scheduled, nowMs),
    pendingInterviewPrepCount: getPendingPreparationCount(
      derived.upcoming,
      params.checklists
    ),
    interviewPracticePercent:
      params.practiceRecords.length > 0
        ? getPracticeCompletionPercentage(
            INTERVIEW_PREP_QUESTIONS.length,
            params.practiceRecords
          )
        : null,
    interviewPracticedCount: practicedCount,
    interviewNeedsImprovementCount: getNeedsImprovementQuestionsCount(
      params.practiceRecords
    ),
    totalInterviewQuestions: INTERVIEW_PREP_QUESTIONS.length,
  }
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function buildActivityTimeline(params: {
  trackedApplications: TrackedApplication[]
  codingRecords: CodingProblemRecord[]
  aptitudeSessions: AptitudeSessionRecord[]
  interviewPracticeRecords: QuestionPracticeRecord[]
  preparationRecords: PreparationProgressRecord[]
  communicationWorkspace?: CommunicationWorkspaceRecord
  companyPrepRecords?: UserCompanyPrepRecord[]
  companyNameById?: Map<string, string>
}): ActivityTimelineItem[] {
  const events: ActivityTimelineItem[] = []

  for (const { application, job } of params.trackedApplications) {
    const title = job?.title ?? "Opportunity"
    const company = job?.companyName ?? "Company"

    events.push({
      id: `tl_app_create_${application.id}`,
      category: "application",
      title: `Applied to ${title}`,
      detail: `${company} • Status: ${application.status}`,
      timestamp: application.appliedAt,
      href: "/applications",
    })

    if (
      application.lastUpdatedAt !== application.appliedAt &&
      Date.parse(application.lastUpdatedAt) > Date.parse(application.appliedAt)
    ) {
      events.push({
        id: `tl_app_update_${application.id}`,
        category: "application",
        title: `Application updated to ${application.status}`,
        detail: `${title} at ${company}`,
        timestamp: application.lastUpdatedAt,
        href: "/applications",
      })
    }

    if (
      application.status === "Interview" &&
      application.interviewDetails?.scheduledAt
    ) {
      const parsed = Date.parse(application.interviewDetails.scheduledAt)
      if (!Number.isNaN(parsed)) {
        events.push({
          id: `tl_int_${application.id}`,
          category: "interview",
          title: `${
            parsed >= Date.now() ? "Interview scheduled" : "Interview round"
          }: ${company}`,
          detail: `${title} • ${
            application.interviewDetails.round || "Interview Round"
          }`,
          timestamp: new Date(parsed).toISOString(),
          href: "/interviews",
        })
      }
    }
  }

  for (const code of params.codingRecords) {
    if (code.attemptsCount === 0 && !code.solved) continue
    events.push({
      id: `tl_code_${code.id}`,
      category: "coding",
      title: code.solved
        ? `Solved "${code.title}"`
        : `Attempted "${code.title}"`,
      detail: `${code.difficulty} • ${code.attemptsCount} attempt(s)`,
      timestamp: code.updatedAt,
      href: `/coding/${code.slug}`,
    })
  }

  for (const session of params.aptitudeSessions) {
    const isMockTest = session.sessionKind === "mock_test"
    events.push({
      id: `tl_apt_${session.id}`,
      category: "aptitude",
      title: isMockTest
        ? `Completed Mock Test: ${session.testName || session.category}`
        : `Completed ${session.category} Practice`,
      detail: `Score ${session.correct}/${session.totalQuestions} (${Math.round(
        session.accuracy
      )}% accuracy)`,
      timestamp: session.completedAt,
      href: isMockTest ? "/mock-tests" : "/aptitude",
    })
  }

  const questionLookup = new Map(
    INTERVIEW_PREP_QUESTIONS.map((q) => [q.id, q])
  )
  for (const prac of params.interviewPracticeRecords) {
    const q = questionLookup.get(prac.questionId)
    const isCommTopic = q?.section === "HR" || q?.section === "Behavioral"
    events.push({
      id: `tl_iprac_${prac.id}`,
      category: "interview",
      title: `Interview Prep (${prac.status})`,
      detail: q ? `${q.section}: ${q.question}` : prac.questionId,
      timestamp: prac.updatedAt,
      href: isCommTopic ? "/communication" : "/interviews",
    })
  }

  if (params.communicationWorkspace) {
    const exerciseById = new Map(COMMUNICATION_EXERCISES.map((ex) => [ex.id, ex]))
    for (const ex of params.communicationWorkspace.exercises) {
      if (!ex.completed && ex.responseDraft.trim().length === 0) continue
      const def = exerciseById.get(ex.exerciseId)
      events.push({
        id: `tl_comm_ex_${ex.id}`,
        category: "interview",
        title: ex.completed
          ? "Completed Communication Exercise"
          : "Saved Communication Exercise Draft",
        detail: def ? def.title : ex.exerciseId,
        timestamp: ex.updatedAt,
        href: "/communication",
      })
    }

    const introFilled = countCompletedSelfIntroSections(
      params.communicationWorkspace.selfIntro.sections
    )
    if (introFilled > 0) {
      events.push({
        id: `tl_comm_intro_${params.communicationWorkspace.userId}`,
        category: "interview",
        title: "Updated Self Introduction Builder",
        detail: `${introFilled}/6 structured sections saved`,
        timestamp: params.communicationWorkspace.selfIntro.updatedAt,
        href: "/communication",
      })
    }
  }

  for (const prep of params.preparationRecords) {
    if (prep.status === "not_started") continue
    events.push({
      id: `tl_prep_${prep.id}`,
      category: "preparation",
      title:
        prep.status === "completed"
          ? `Completed ${prep.topicName}`
          : `Updated ${prep.topicName}`,
      detail: `${prep.subjectName} • ${prep.progressPercent}%`,
      timestamp: prep.updatedAt,
      href: "/preparation",
    })
  }

  if (params.companyPrepRecords) {
    for (const cprep of params.companyPrepRecords) {
      if (
        !cprep.bookmarked &&
        cprep.status === "Not Started" &&
        cprep.checklistCompletedKeys.length === 0 &&
        cprep.notes.length === 0
      ) {
        continue
      }
      if (!(Date.parse(cprep.updatedAt) > 0)) continue
      const compName =
        params.companyNameById?.get(cprep.companyId) ?? cprep.companyId
      events.push({
        id: `tl_comp_${cprep.id}`,
        category: "application",
        title: `Company Prep: ${compName}`,
        detail: `${cprep.status} • ${cprep.checklistCompletedKeys.length}/8 checklist items`,
        timestamp: cprep.updatedAt,
        href: `/companies/${cprep.companyId}`,
      })
    }
  }

  return events
    .filter((item) => !Number.isNaN(Date.parse(item.timestamp)))
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
}

export function buildWeeklyActivitySeries(
  timeline: ActivityTimelineItem[],
  nowMs = Date.now()
): { hasActivity: boolean; points: WeeklyActivityPoint[] } {
  const countsByKey = new Map<string, number>()

  for (const item of timeline) {
    const parsed = Date.parse(item.timestamp)
    if (Number.isNaN(parsed)) continue
    const key = toLocalDateKey(new Date(parsed))
    countsByKey.set(key, (countsByKey.get(key) ?? 0) + 1)
  }

  const points: WeeklyActivityPoint[] = []
  let totalInWindow = 0

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(nowMs - offset * 24 * 60 * 60 * 1000)
    const key = toLocalDateKey(date)
    const count = countsByKey.get(key) ?? 0
    totalInWindow += count
    points.push({
      dateKey: key,
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      count,
    })
  }

  return {
    hasActivity: totalInWindow > 0,
    points,
  }
}

export function buildFullAnalyticsReport(params: {
  jobs: Job[]
  savedJobs: SavedJob[]
  applications: Application[]
  practiceRecords: QuestionPracticeRecord[]
  checklists: InterviewChecklistRecord[]
  profile: UserProfile
  catalogProblems: Problem[]
  codingRecords: CodingProblemRecord[]
  aptitudeSessions: AptitudeSessionRecord[]
  preparationRecords: PreparationProgressRecord[]
  communicationWorkspace?: CommunicationWorkspaceRecord
  companyPrepRecords?: UserCompanyPrepRecord[]
  nowMs?: number
}): FullAnalyticsReport {
  const nowMs = params.nowMs ?? Date.now()
  const jobsById = new Map(params.jobs.map((job) => [job.id, job]))
  const trackedApplications: TrackedApplication[] = params.applications.map(
    (application) => ({
      application,
      job: jobsById.get(application.jobId) ?? null,
    })
  )

  const preparation = computePreparationAnalytics(params.preparationRecords)
  const coding = computeCodingAnalytics(params.catalogProblems, params.codingRecords)
  const aptitude = computeAptitudeAnalytics(params.aptitudeSessions)
  const mockTests = computeMockTestAnalyticsSummary(params.aptitudeSessions)
  const commWorkspace =
    params.communicationWorkspace ??
    createEmptyWorkspace(params.profile.userId)
  const communication = computeCommunicationAnalyticsSummary({
    practiceRecords: params.practiceRecords,
    workspace: commWorkspace,
  })
  const companyCatalog = buildCompanyCatalogFromJobs(params.jobs)
  const companies = computeCompanyAnalyticsSummary({
    companies: companyCatalog,
    prepRecords: params.companyPrepRecords ?? [],
    applications: params.applications,
    jobs: params.jobs,
  })
  const unifiedBookmarks = assembleUnifiedBookmarks({
    jobs: params.jobs,
    savedJobs: params.savedJobs,
    companies: companyCatalog,
    companyPreps: params.companyPrepRecords ?? [],
    prepRecords: params.preparationRecords,
    interviewPracticeRecords: params.practiceRecords,
    codingRecords: params.codingRecords,
  })
  const bookmarks = computeBookmarksSummary(unifiedBookmarks)
  const career = computeCareerAnalytics({
    jobs: params.jobs,
    savedJobs: params.savedJobs,
    applications: params.applications,
    trackedApplications,
    practiceRecords: params.practiceRecords,
    checklists: params.checklists,
    nowMs,
  })
  const profileCompletion = calculateProfileCompletion(params.profile)

  const companyNameById = new Map(
    companyCatalog.map((comp) => [comp.companyId, comp.companyName])
  )

  const timeline = buildActivityTimeline({
    trackedApplications,
    codingRecords: params.codingRecords,
    aptitudeSessions: params.aptitudeSessions,
    interviewPracticeRecords: params.practiceRecords,
    preparationRecords: params.preparationRecords,
    communicationWorkspace: commWorkspace,
    companyPrepRecords: params.companyPrepRecords,
    companyNameById,
  })

  const weeklyActivity = buildWeeklyActivitySeries(timeline, nowMs)

  return {
    overview: {
      preparationProgressPercent: preparation.overallProgressPercent,
      codingProgressPercent: coding.progressPercent,
      aptitudeAccuracyPercent: aptitude.accuracyPercentage,
      totalApplications: career.totalApplications,
      interviewCount: career.interviewCount,
      interviewPrepPercent: career.interviewPracticePercent,
      profileCompletionPercent: profileCompletion.percentage,
    },
    preparation,
    coding,
    aptitude,
    mockTests,
    communication,
    companies,
    bookmarks,
    career,
    weeklyActivity,
    timeline: timeline.slice(0, 15),
  }
}

export const APPLICATION_STATUS_ORDER = ALL_APPLICATION_STATUSES
