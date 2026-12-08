"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Application } from "@/features/applications/types/application"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import type { Job } from "@/features/jobs/types/job"
import {
  calculateJobRelevanceScore,
  type ProfileMatchCriteria,
} from "@/features/jobs/utils/jobCalculations"
import { cn } from "@/lib/utils"
import {
  formatCompensation,
  formatRelativeDate,
} from "@/shared/utils/formatters"
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  Laptop,
  MapPin,
  Sparkles,
} from "lucide-react"

interface JobCardProps {
  job: Job
  isSaved: boolean
  application?: Application
  studentSkills: string[]
  profileMatchCriteria?: ProfileMatchCriteria
  isApplying?: boolean
  onToggleSave: (job: Job) => void
  onApply: (job: Job) => void
}

export function JobCard({
  job,
  isSaved,
  application,
  studentSkills,
  profileMatchCriteria,
  isApplying = false,
  onToggleSave,
  onApply,
}: JobCardProps) {
  const { score, matchedSkills } = React.useMemo(
    () =>
      calculateJobRelevanceScore(
        job,
        profileMatchCriteria ?? { skills: studentSkills }
      ),
    [job, profileMatchCriteria, studentSkills]
  )

  const matchedSet = React.useMemo(
    () => new Set(matchedSkills.map((s) => s.toLowerCase())),
    [matchedSkills]
  )

  const compensation = formatCompensation(
    job.salaryMin,
    job.salaryMax,
    job.currency,
    job.employmentType
  )
  const postedLabel = formatRelativeDate(job.postedAt)
  const hasApplied = Boolean(application)

  return (
    <Card className="group border-border/80 bg-card/80 backdrop-blur-sm hover:border-primary/40 hover:shadow-md transition-all duration-200">
      <CardContent className="p-5 sm:p-6 space-y-4">
        {/* Top Row: Avatar, Title/Company, Save */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyAvatar
              companyName={job.companyName}
              companyLogo={job.companyLogo}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/jobs/${job.id}`}
                  className="font-heading text-lg font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
                >
                  {job.title}
                </Link>
                {score > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-primary/20 text-[11px] font-medium gap-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    {score}% match
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium text-muted-foreground mt-0.5 truncate">
                {job.companyName}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
            aria-pressed={isSaved}
            onClick={() => onToggleSave(job)}
            className={cn(
              "shrink-0 rounded-lg",
              isSaved
                ? "text-primary bg-primary/10 hover:bg-primary/15 hover:text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isSaved ? (
              <BookmarkCheck className="h-5 w-5" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </Button>
        </div>

        {/* Metadata Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2.5 py-1 text-foreground font-medium">
            <Briefcase className="h-3.5 w-3.5 text-primary" />
            {job.employmentType}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2.5 py-1">
            <Laptop className="h-3.5 w-3.5" />
            {job.workMode}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2.5 py-1">
            <MapPin className="h-3.5 w-3.5" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2.5 py-1">
            <GraduationCap className="h-3.5 w-3.5" />
            {job.experience}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-success/10 text-success px-2.5 py-1 font-semibold">
            <IndianRupee className="h-3.5 w-3.5" />
            {compensation.replace(/^₹/, "")}
          </span>
        </div>

        {/* Short description */}
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {job.description}
        </p>

        {/* Required skills */}
        <div className="flex flex-wrap gap-1.5">
          {job.skills.map((skill) => {
            const isMatched = matchedSet.has(skill.toLowerCase())
            return (
              <Badge
                key={skill}
                variant="outline"
                className={cn(
                  "text-xs font-normal",
                  isMatched
                    ? "border-primary/40 bg-primary/10 text-primary font-medium"
                    : "border-border text-muted-foreground"
                )}
              >
                {skill}
              </Badge>
            )
          })}
        </div>

        {/* Footer: Posted date + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/60">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Posted {postedLabel}
            </span>
            {application && (
              <span className="inline-flex items-center gap-1 text-success font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Status: {application.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Link href={`/jobs/${job.id}`} className="flex-1 sm:flex-initial">
              <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto">
                View Details
              </Button>
            </Link>
            <Button
              type="button"
              size="sm"
              disabled={hasApplied || isApplying}
              onClick={() => onApply(job)}
              variant={hasApplied ? "secondary" : "default"}
              className={cn(
                "flex-1 sm:flex-initial",
                hasApplied && "text-success border border-success/30 bg-success/10 opacity-100"
              )}
            >
              {hasApplied ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Applied
                </>
              ) : isApplying ? (
                "Applying..."
              ) : (
                "Apply Now"
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
