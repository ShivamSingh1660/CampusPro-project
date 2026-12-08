export type ApplicationStatus =
  | "Applied"
  | "Under Review"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Withdrawn"

export type InterviewType =
  | "Technical"
  | "HR"
  | "Behavioral"
  | "System Design"
  | "Managerial"
  | "Assignment"

export interface InterviewDetails {
  scheduledAt?: string
  round?: string
  interviewType?: InterviewType
  prepNotes?: string
}

export interface Application {
  id: string
  userId: string
  jobId: string
  appliedAt: string
  status: ApplicationStatus
  notes: string
  lastUpdatedAt: string
  interviewDetails?: InterviewDetails
}

export interface CreateApplicationInput {
  userId: string
  jobId: string
  notes?: string
  status?: ApplicationStatus
  interviewDetails?: InterviewDetails
}

export interface UpdateApplicationInput {
  status?: ApplicationStatus
  notes?: string
  interviewDetails?: InterviewDetails
}

export interface ApplyToJobResult {
  created: boolean
  duplicate: boolean
  application: Application
  message: string
}
