export type WorkMode = "Remote" | "Hybrid" | "On-site"

export type EmploymentType = "Full-time" | "Internship"

export type ExperienceLevel = "Fresher" | "0-1 years" | "1-3 years"

export type JobSortOption = "latest" | "relevance" | "salary"

export type SalaryFilterOption =
  | "all"
  | "stipend-25k-plus"
  | "0-6lpa"
  | "6-12lpa"
  | "12lpa-plus"

export interface JobCompanyInfo {
  industry: string
  size: string
  website: string
  about: string
}

export interface Job {
  id: string
  title: string
  companyId: string
  companyName: string
  companyLogo: string
  companyInfo: JobCompanyInfo
  description: string
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  skills: string[]
  location: string
  workMode: WorkMode
  employmentType: EmploymentType
  experience: ExperienceLevel
  salaryMin: number
  salaryMax: number
  currency: string
  postedAt: string
  deadline: string
  isActive: boolean
}

export interface SavedJob {
  id: string
  userId: string
  jobId: string
  savedAt: string
}

export interface RecentlyViewedJob {
  id: string
  userId: string
  jobId: string
  viewedAt: string
}

export interface JobFilterState {
  search: string
  employmentType: "All" | EmploymentType
  workMode: "All" | WorkMode
  experience: "All" | ExperienceLevel
  location: string
  salaryRange: SalaryFilterOption
  skills: string[]
  onlySaved: boolean
  sortBy: JobSortOption
}

export const DEFAULT_JOB_FILTERS: JobFilterState = {
  search: "",
  employmentType: "All",
  workMode: "All",
  experience: "All",
  location: "All",
  salaryRange: "all",
  skills: [],
  onlySaved: false,
  sortBy: "latest",
}
