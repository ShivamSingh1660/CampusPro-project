import type {
  Application,
  ApplicationStatus,
  ApplyToJobResult,
  InterviewDetails,
  UpdateApplicationInput,
} from "@/features/applications/types/application"
import {
  applicationRepository,
  type ApplicationRepository,
} from "@/features/applications/services/applicationRepository"
import { jobRepository } from "@/features/jobs/services/jobRepository"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export class ApplicationService {
  private readonly repo: ApplicationRepository

  constructor(repo: ApplicationRepository) {
    this.repo = repo
  }

  async getUserApplications(userId = getCurrentUserContext().id): Promise<Application[]> {
    return this.repo.getAllByUser(userId)
  }

  async hasAppliedToJob(
    jobId: string,
    userId = getCurrentUserContext().id
  ): Promise<boolean> {
    const existing = await this.repo.getByJobAndUser(jobId, userId)
    return existing !== null
  }

  async applyToJob(
    jobId: string,
    notes?: string,
    userId = getCurrentUserContext().id
  ): Promise<ApplyToJobResult> {
    if (!jobId.trim()) {
      throw new Error("A valid jobId is required to submit an application.")
    }
    return this.repo.create({
      userId,
      jobId,
      notes,
    })
  }

  /**
   * Creates a tracked application for an existing job in the Jobs catalog.
   * Rejects invalid jobIds so no broken job references are persisted.
   */
  async createManualApplication(
    input: {
      jobId: string
      status?: ApplicationStatus
      notes?: string
      interviewDetails?: InterviewDetails
    },
    userId = getCurrentUserContext().id
  ): Promise<ApplyToJobResult> {
    const cleanJobId = input.jobId.trim()
    if (!cleanJobId) {
      throw new Error("Please select an opportunity from the Jobs catalog.")
    }

    const job = await jobRepository.getById(cleanJobId)
    if (!job) {
      throw new Error("Selected job opportunity could not be found in the catalog.")
    }

    return this.repo.create({
      userId,
      jobId: job.id,
      status: input.status,
      notes: input.notes,
      interviewDetails: input.interviewDetails,
    })
  }

  async updateApplicationStatus(
    applicationId: string,
    status: ApplicationStatus,
    notes?: string,
    userId = getCurrentUserContext().id
  ): Promise<Application | null> {
    return this.repo.updateStatus(applicationId, userId, status, notes)
  }

  async updateApplication(
    applicationId: string,
    patch: UpdateApplicationInput,
    userId = getCurrentUserContext().id
  ): Promise<Application | null> {
    return this.repo.update(applicationId, userId, patch)
  }

  async deleteApplication(
    applicationId: string,
    userId = getCurrentUserContext().id
  ): Promise<boolean> {
    return this.repo.delete(applicationId, userId)
  }
}

export const applicationService = new ApplicationService(applicationRepository)
