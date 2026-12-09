import { applicationService } from "@/features/applications/services/applicationService"
import { preparationProgressRepository } from "@/features/analytics/services/preparationProgressRepository"
import { getHrCommunicationQuestions, resolveQuestionHrCategory } from "@/features/communication/utils/communicationCalculations"
import {
  companyPrepRepository,
  createEmptyCompanyPrepRecord,
  type CompanyPrepRepository,
} from "@/features/companies/services/companyPrepRepository"
import type {
  CompanyCatalogProfile,
  CompanyDetailWorkspaceData,
  CompanyDirectoryItem,
  CompanyPrepStatus,
  LinkedHrQuestionItem,
  LinkedPrepTopicItem,
  UserCompanyPrepRecord,
} from "@/features/companies/types/company"
import {
  buildCompanyCatalogFromJobs,
  getCompanyChecklistCompletionPercent,
} from "@/features/companies/utils/companyCalculations"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import { jobRepository, type JobRepository } from "@/features/jobs/services/jobRepository"
import { PREPARATION_TOPICS } from "@/features/preparation/data/preparationSyllabus"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class CompanyService {
  private readonly jobRepo: JobRepository
  private readonly prepRepo: CompanyPrepRepository

  constructor(jobRepo: JobRepository, prepRepo: CompanyPrepRepository) {
    this.jobRepo = jobRepo
    this.prepRepo = prepRepo
  }

  async getCompanyCatalog(): Promise<CompanyCatalogProfile[]> {
    const jobs = await this.jobRepo.getAll()
    return buildCompanyCatalogFromJobs(jobs)
  }

  async getDirectory(
    userId = getCurrentUserContext().id
  ): Promise<CompanyDirectoryItem[]> {
    const [jobs, userPreps, applications] = await Promise.all([
      this.jobRepo.getAll(),
      this.prepRepo.getAllByUser(userId),
      applicationService.getUserApplications(userId),
    ])

    const companies = buildCompanyCatalogFromJobs(jobs)
    const prepByCompany = new Map(userPreps.map((p) => [p.companyId, p]))
    const jobById = new Map(jobs.map((j) => [j.id, j]))

    const appsByCompany = new Map<string, typeof applications>()
    for (const app of applications) {
      const job = jobById.get(app.jobId)
      if (!job) continue
      const list = appsByCompany.get(job.companyId) ?? []
      list.push(app)
      appsByCompany.set(job.companyId, list)
    }

    return companies.map((company) => {
      const prep =
        prepByCompany.get(company.companyId) ??
        createEmptyCompanyPrepRecord(userId, company.companyId)
      const compApps = [...(appsByCompany.get(company.companyId) ?? [])].sort(
        (a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt)
      )

      return {
        company,
        userPrep: prep,
        checklistCompletionPercent: getCompanyChecklistCompletionPercent(
          prep.checklistCompletedKeys
        ),
        applicationsCount: compApps.length,
        latestApplicationStatus: compApps[0]?.status ?? null,
      }
    })
  }

  async getCompanyDetail(
    companyId: string,
    userId = getCurrentUserContext().id
  ): Promise<CompanyDetailWorkspaceData | null> {
    const [jobs, applications, prepRecords, practiceRecords, existingUserPrep] =
      await Promise.all([
        this.jobRepo.getAll(),
        applicationService.getUserApplications(userId),
        preparationProgressRepository.getAllByUser(userId),
        interviewPracticeRepository.getAllByUser(userId),
        this.prepRepo.getByCompany(userId, companyId),
      ])

    const catalog = buildCompanyCatalogFromJobs(jobs)
    const company = catalog.find((c) => c.companyId === companyId)
    if (!company) return null

    const userPrep = existingUserPrep.explored
      ? existingUserPrep
      : await this.prepRepo.markExplored(userId, companyId)

    const jobById = new Map(jobs.map((j) => [j.id, j]))
    const companyApplications = applications
      .map((app) => {
        const job = jobById.get(app.jobId)
        return job && job.companyId === companyId
          ? { application: app, job }
          : null
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort(
        (a, b) =>
          Date.parse(b.application.lastUpdatedAt) -
          Date.parse(a.application.lastUpdatedAt)
      )

    const prepByTopicId = new Map(prepRecords.map((r) => [r.topicId, r]))
    const normalizedSkills = new Set(
      company.requiredSkills.map((s) => s.toLowerCase())
    )

    const matchedTopics: LinkedPrepTopicItem[] = []
    for (const topic of PREPARATION_TOPICS) {
      const matchedSkills = topic.relatedSkills.filter((skill) =>
        normalizedSkills.has(skill.toLowerCase())
      )
      if (matchedSkills.length === 0) continue
      const progress = prepByTopicId.get(topic.id)
      matchedTopics.push({
        topicId: topic.id,
        subjectId: topic.subjectId,
        topicName: topic.name,
        matchedSkills,
        progressStatus: progress?.status ?? "not_started",
        progressPercent: progress?.progressPercent ?? 0,
      })
    }

    // Fallback to core CS fundamentals if role skills are design-focused or unmapped
    const linkedPrepTopics =
      matchedTopics.length > 0
        ? matchedTopics
        : PREPARATION_TOPICS.slice(0, 4).map((topic) => {
            const progress = prepByTopicId.get(topic.id)
            return {
              topicId: topic.id,
              subjectId: topic.subjectId,
              topicName: topic.name,
              matchedSkills: ["Core Placement Prep"],
              progressStatus: progress?.status ?? "not_started",
              progressPercent: progress?.progressPercent ?? 0,
            }
          })

    const practiceByQuestionId = new Map(
      practiceRecords.map((r) => [r.questionId, r])
    )
    const hrQuestions = getHrCommunicationQuestions()
    const linkedHrQuestions: LinkedHrQuestionItem[] = hrQuestions
      .slice(0, 8)
      .map((q) => ({
        questionId: q.id,
        category: resolveQuestionHrCategory(q),
        question: q.question,
        practiceStatus: practiceByQuestionId.get(q.id)?.status ?? "Not Started",
      }))

    return {
      company,
      userPrep,
      checklistCompletionPercent: getCompanyChecklistCompletionPercent(
        userPrep.checklistCompletedKeys
      ),
      companyApplications,
      linkedPrepTopics,
      linkedHrQuestions,
    }
  }

  async setBookmarked(
    companyId: string,
    bookmarked: boolean,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.setBookmarked(userId, companyId, bookmarked)
  }

  async setStatus(
    companyId: string,
    status: CompanyPrepStatus,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.setStatus(userId, companyId, status)
  }

  async toggleChecklistItem(
    companyId: string,
    itemKey: string,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.toggleChecklistItem(userId, companyId, itemKey)
  }

  async addNote(
    companyId: string,
    content: string,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.addNote(userId, companyId, content)
  }

  async updateNote(
    companyId: string,
    noteId: string,
    content: string,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.updateNote(userId, companyId, noteId, content)
  }

  async deleteNote(
    companyId: string,
    noteId: string,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.deleteNote(userId, companyId, noteId)
  }

  async saveUserSelectionNotes(
    companyId: string,
    notes: string,
    userId = getCurrentUserContext().id
  ): Promise<UserCompanyPrepRecord> {
    return this.prepRepo.saveUserSelectionNotes(userId, companyId, notes)
  }
}

export const companyService = new CompanyService(
  jobRepository,
  companyPrepRepository
)
