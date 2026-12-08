"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { applicationService } from "@/features/applications/services/applicationService"
import type { Application } from "@/features/applications/types/application"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { jobService } from "@/features/jobs/services/jobService"
import type { Job } from "@/features/jobs/types/job"
import { calculateJobRelevanceScore } from "@/features/jobs/utils/jobCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { cn } from "@/lib/utils"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"
import {
  formatCalendarDate,
  formatCompensation,
  formatRelativeDate,
  getDaysUntilDeadline,
} from "@/shared/utils/formatters"
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  GraduationCap,
  IndianRupee,
  Info,
  Laptop,
  ListChecks,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react"

interface JobDetailsViewProps {
  jobId: string
}

export function JobDetailsView({ jobId }: JobDetailsViewProps) {
  const [userContext, setUserContext] = React.useState(() => getCurrentUserContext())

  React.useEffect(() => {
    return domainEvents.subscribe("profile:changed", () => {
      setUserContext(getCurrentUserContext())
    })
  }, [])
  const [job, setJob] = React.useState<Job | null>(null)
  const [isSaved, setIsSaved] = React.useState(false)
  const [application, setApplication] = React.useState<Application | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isApplying, setIsApplying] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const details = await jobService.getJobDetails(jobId, userContext.id)
        if (!active) return
        setJob(details.job)
        setIsSaved(details.isSaved)
        setApplication(details.application)

        if (details.job) {
          void jobService.recordJobView(details.job.id, userContext.id)
        }
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Unable to load opportunity details."
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [jobId, userContext.id])

  const handleToggleSave = async () => {
    if (!job) return
    try {
      const result = await jobService.toggleSaveJob(job.id, userContext.id)
      setIsSaved(result.isSaved)
      if (result.isSaved) {
        toast.success(`Saved "${job.title}"`, {
          description: "Persisted to your saved jobs list.",
        })
      } else {
        toast.info(`Removed "${job.title}" from saved jobs`)
      }
    } catch (err) {
      toast.error("Failed to update saved state", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
    }
  }

  const handleApply = async () => {
    if (!job) return
    if (application) {
      toast.info("Already applied", {
        description: "Duplicate applications to the same opportunity are prevented.",
      })
      return
    }

    setIsApplying(true)
    try {
      const result = await applicationService.applyToJob(job.id, "", userContext.id)
      setApplication(result.application)
      if (result.duplicate) {
        toast.info("Duplicate application prevented", {
          description: result.message,
        })
        return
      }
      toast.success(`Applied to ${job.title}`, {
        description:
          "Locally recorded in CampusPro (demo mode — not an external company submission).",
      })
    } catch (err) {
      toast.error("Could not record application", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
    } finally {
      setIsApplying(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold font-heading">
          {error ? "Could not load opportunity" : "Opportunity not found"}
        </h1>
        <p className="text-muted-foreground">
          {error ||
            "This opportunity may have been removed or the link is no longer valid."}
        </p>
        <Link href="/jobs">
          <Button variant="default" className="mt-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Jobs
          </Button>
        </Link>
      </div>
    )
  }

  const { score, matchedSkills } = calculateJobRelevanceScore(job, {
    skills: userContext.skills,
    desiredRoles: userContext.desiredRoles,
    preferredLocations: userContext.preferredLocations,
    preferredWorkModes: userContext.preferredWorkModes,
    preferredEmploymentTypes: userContext.preferredEmploymentTypes,
  })
  const matchedSet = new Set(matchedSkills.map((s) => s.toLowerCase()))
  const compensation = formatCompensation(
    job.salaryMin,
    job.salaryMax,
    job.currency,
    job.employmentType
  )
  const daysLeft = getDaysUntilDeadline(job.deadline)
  const hasApplied = Boolean(application)

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Top navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/jobs">
          <Button type="button" variant="ghost" size="sm" className="-ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Jobs
          </Button>
        </Link>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleSave}
            aria-pressed={isSaved}
            className={cn(isSaved && "border-primary/40 bg-primary/10 text-primary")}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                Save Job
              </>
            )}
          </Button>

          <Button
            type="button"
            disabled={hasApplied || isApplying}
            onClick={handleApply}
            variant={hasApplied ? "secondary" : "default"}
            className={cn(
              hasApplied && "border border-success/30 bg-success/10 text-success opacity-100"
            )}
          >
            {hasApplied ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Applied
              </>
            ) : isApplying ? (
              "Recording Application..."
            ) : (
              "Apply Now"
            )}
          </Button>
        </div>
      </div>

      {/* Hero Header Card */}
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <CompanyAvatar
                companyName={job.companyName}
                companyLogo={job.companyLogo}
                size="lg"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight">
                    {job.title}
                  </h1>
                  {score > 0 && (
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary border-primary/20 gap-1"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {score}% profile skill match
                    </Badge>
                  )}
                </div>
                <p className="text-base font-medium text-muted-foreground">
                  {job.companyName} • {job.location}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1 text-sm">
              <span className="text-lg font-bold text-success flex items-center gap-1">
                <IndianRupee className="h-4 w-4" />
                {compensation.replace(/^₹/, "")}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Posted {formatRelativeDate(job.postedAt)}
              </span>
            </div>
          </div>

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-border/60">
            <MetaTile
              icon={<Briefcase className="h-4 w-4 text-primary" />}
              label="Employment Type"
              value={job.employmentType}
            />
            <MetaTile
              icon={<Laptop className="h-4 w-4 text-primary" />}
              label="Work Mode"
              value={job.workMode}
            />
            <MetaTile
              icon={<MapPin className="h-4 w-4 text-primary" />}
              label="Location"
              value={job.location}
            />
            <MetaTile
              icon={<GraduationCap className="h-4 w-4 text-primary" />}
              label="Experience"
              value={job.experience}
            />
            <MetaTile
              icon={<Calendar className="h-4 w-4 text-warning" />}
              label="Deadline"
              value={
                daysLeft !== null && daysLeft > 0
                  ? `${formatCalendarDate(job.deadline)} (${daysLeft}d left)`
                  : formatCalendarDate(job.deadline)
              }
            />
          </div>

          {/* Application Status / Honest Demo Notice */}
          {application ? (
            <div className="rounded-xl border border-success/30 bg-success/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-foreground">
                    Application Recorded ({application.status})
                  </p>
                  <p className="text-muted-foreground mt-0.5">
                    Applied on {formatCalendarDate(application.appliedAt)} • Reference ID:{" "}
                    <span className="font-mono text-xs">{application.id}</span>. Stored
                    locally in demo mode (not submitted to an external company) and ready
                    for the Application Tracker.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-secondary/40 p-3.5 flex items-start gap-2.5 text-xs text-muted-foreground">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>
                Demo mode: clicking <strong>Apply Now</strong> records your application
                locally in CampusPro for tracking and prevents duplicate applications—it
                does not submit to an external company portal.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content + Company Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </CardContent>
          </Card>

          {/* Responsibilities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-primary" />
                Key Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground">
                {job.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Requirements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground">
                {job.requirements.map((req) => (
                  <li key={req} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Gift className="h-5 w-5 text-success" />
                Perks & Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground">
                {job.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-1" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Required Skills & Company Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Required Skills</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => {
                  const isMatched = matchedSet.has(skill.toLowerCase())
                  return (
                    <Badge
                      key={skill}
                      variant="outline"
                      className={cn(
                        "px-3 py-1 text-xs",
                        isMatched
                          ? "border-primary/40 bg-primary/10 text-primary font-semibold"
                          : "border-border text-foreground"
                      )}
                    >
                      {skill}
                      {isMatched ? " ✓" : ""}
                    </Badge>
                  )
                })}
              </div>
              {matchedSkills.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Matches {matchedSkills.length} of {job.skills.length} skills from your
                  student profile ({userContext.name}).
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CompanyAvatar
                  companyName={job.companyName}
                  companyLogo={job.companyLogo}
                />
                <div>
                  <p className="font-semibold text-foreground">{job.companyName}</p>
                  <p className="text-xs text-muted-foreground">{job.companyInfo.industry}</p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {job.companyInfo.about}
              </p>

              <div className="space-y-2 pt-2 border-t border-border/60 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    Company Size
                  </span>
                  <span className="font-medium text-foreground">
                    {job.companyInfo.size}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Website</span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    {job.companyInfo.website.replace(/^https?:\/\//, "")}
                    <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function MetaTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/30 p-3 space-y-1">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-sm font-semibold text-foreground truncate" title={value}>
        {value}
      </p>
    </div>
  )
}
