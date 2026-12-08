"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { APPLICATION_STATUS_STYLES } from "@/features/applications/components/statusStyles"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { ApplicationStatus } from "@/features/applications/types/application"
import { ALL_APPLICATION_STATUSES } from "@/features/applications/utils/applicationCalculations"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { cn } from "@/lib/utils"
import {
  formatCalendarDate,
  formatRelativeDate,
} from "@/shared/utils/formatters"
import {
  Briefcase,
  Calendar,
  Clock,
  Laptop,
  MapPin,
  StickyNote,
  Video,
} from "lucide-react"

interface ApplicationCardProps {
  item: TrackedApplication
  layout: "pipeline" | "list"
  isSaving?: boolean
  onSelect: (applicationId: string) => void
  onQuickStatusChange: (applicationId: string, status: ApplicationStatus) => void
}

export function ApplicationCard({
  item,
  layout,
  isSaving = false,
  onSelect,
  onQuickStatusChange,
}: ApplicationCardProps) {
  const { application, job } = item
  const title = job?.title ?? "Opportunity Unavailable"
  const companyName = job?.companyName ?? "Unknown Company"
  const statusStyle = APPLICATION_STATUS_STYLES[application.status]

  const interviewDateLabel = React.useMemo(() => {
    const raw = application.interviewDetails?.scheduledAt
    if (!raw) return null
    const parsed = Date.parse(raw)
    if (Number.isNaN(parsed)) return raw
    return new Date(parsed).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    })
  }, [application.interviewDetails?.scheduledAt])

  if (layout === "list") {
    return (
      <Card className="border-border/80 bg-card/80 hover:border-primary/40 transition-all">
        <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <CompanyAvatar companyName={companyName} companyLogo={job?.companyLogo} />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(application.id)}
                  className="text-left font-heading text-base sm:text-lg font-semibold text-foreground hover:text-primary transition-colors truncate cursor-pointer"
                >
                  {title}
                </button>
                <Badge variant="outline" className={cn("text-xs", statusStyle.badgeClass)}>
                  {application.status}
                </Badge>
              </div>

              <p className="text-sm font-medium text-muted-foreground">{companyName}</p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-0.5">
                {job?.employmentType && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2 py-0.5 text-foreground font-medium">
                    <Briefcase className="h-3 w-3 text-primary" />
                    {job.employmentType}
                  </span>
                )}
                {job?.workMode && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2 py-0.5">
                    <Laptop className="h-3 w-3" />
                    {job.workMode}
                  </span>
                )}
                {job?.location && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2 py-0.5">
                    <MapPin className="h-3 w-3" />
                    {job.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Applied {formatCalendarDate(application.appliedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Updated {formatRelativeDate(application.lastUpdatedAt)}
                </span>
              </div>

              {application.status === "Interview" &&
                (interviewDateLabel || application.interviewDetails?.round) && (
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs text-primary mt-1">
                    <Video className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {application.interviewDetails?.round || "Interview"}
                      {application.interviewDetails?.interviewType
                        ? ` (${application.interviewDetails.interviewType})`
                        : ""}
                      {interviewDateLabel ? ` • ${interviewDateLabel}` : ""}
                    </span>
                  </div>
                )}

              {application.notes && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 line-clamp-1 pt-0.5">
                  <StickyNote className="h-3 w-3 shrink-0 text-primary" />
                  <span className="truncate">{application.notes}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <select
              aria-label={`Change status for ${title}`}
              disabled={isSaving}
              value={application.status}
              onChange={(e) =>
                onQuickStatusChange(
                  application.id,
                  e.target.value as ApplicationStatus
                )
              }
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {ALL_APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelect(application.id)}
            >
              Details & Notes
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/80 bg-card hover:border-primary/40 transition-all shadow-sm">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <CompanyAvatar
            companyName={companyName}
            companyLogo={job?.companyLogo}
            className="h-10 w-10 text-xs rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onSelect(application.id)}
              className="text-left font-heading text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer"
            >
              {title}
            </button>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{companyName}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
          {job?.employmentType && (
            <span className="rounded bg-secondary/70 px-2 py-0.5 text-foreground font-medium">
              {job.employmentType}
            </span>
          )}
          {job?.workMode && (
            <span className="rounded bg-secondary/70 px-2 py-0.5">{job.workMode}</span>
          )}
          {job?.location && (
            <span className="inline-flex items-center gap-1 rounded bg-secondary/70 px-2 py-0.5">
              <MapPin className="h-3 w-3" />
              {job.location}
            </span>
          )}
        </div>

        {application.status === "Interview" &&
          (interviewDateLabel || application.interviewDetails?.round) && (
            <div className="rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1.5 text-[11px] text-primary space-y-0.5">
              <div className="font-medium flex items-center gap-1.5">
                <Video className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {application.interviewDetails?.round || "Interview Scheduled"}
                </span>
              </div>
              {interviewDateLabel && (
                <p className="text-[11px] text-primary/90">{interviewDateLabel}</p>
              )}
            </div>
          )}

        {application.notes && (
          <p className="text-xs text-muted-foreground line-clamp-2 bg-secondary/30 rounded-md px-2.5 py-1.5">
            {application.notes}
          </p>
        )}

        <div className="text-[11px] text-muted-foreground space-y-0.5 pt-1 border-t border-border/60">
          <div className="flex items-center justify-between gap-2">
            <span>Applied {formatCalendarDate(application.appliedAt)}</span>
            <span>Updated {formatRelativeDate(application.lastUpdatedAt)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <select
            aria-label={`Update status for ${title}`}
            disabled={isSaving}
            value={application.status}
            onChange={(e) =>
              onQuickStatusChange(
                application.id,
                e.target.value as ApplicationStatus
              )
            }
            className="h-8 flex-1 min-w-0 rounded-md border border-input bg-background px-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            {ALL_APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelect(application.id)}
            className="h-8 px-2.5 text-xs shrink-0"
          >
            Manage
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
