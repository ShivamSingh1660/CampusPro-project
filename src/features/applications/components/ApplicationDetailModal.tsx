"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { APPLICATION_STATUS_STYLES } from "@/features/applications/components/statusStyles"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type {
  ApplicationStatus,
  InterviewDetails,
  InterviewType,
  UpdateApplicationInput,
} from "@/features/applications/types/application"
import { ALL_APPLICATION_STATUSES } from "@/features/applications/utils/applicationCalculations"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { cn } from "@/lib/utils"
import {
  formatCalendarDate,
  formatCompensation,
  formatRelativeDate,
} from "@/shared/utils/formatters"
import {
  Briefcase,
  Calendar,
  ExternalLink,
  Laptop,
  MapPin,
  Trash2,
  Video,
  X,
} from "lucide-react"

interface ApplicationDetailModalProps {
  item: TrackedApplication | null
  isSaving?: boolean
  onClose: () => void
  onSave: (applicationId: string, patch: UpdateApplicationInput) => Promise<boolean>
  onDelete: (applicationId: string) => Promise<boolean>
}

const INTERVIEW_TYPES: InterviewType[] = [
  "Technical",
  "HR",
  "Behavioral",
  "System Design",
  "Managerial",
  "Assignment",
]

export function ApplicationDetailModal({
  item,
  isSaving = false,
  onClose,
  onSave,
  onDelete,
}: ApplicationDetailModalProps) {
  const [status, setStatus] = React.useState<ApplicationStatus>(
    item?.application.status ?? "Applied"
  )
  const [notes, setNotes] = React.useState<string>(item?.application.notes ?? "")
  const [scheduledAt, setScheduledAt] = React.useState<string>(
    item?.application.interviewDetails?.scheduledAt ?? ""
  )
  const [round, setRound] = React.useState<string>(
    item?.application.interviewDetails?.round ?? ""
  )
  const [interviewType, setInterviewType] = React.useState<InterviewType | "">(
    item?.application.interviewDetails?.interviewType ?? ""
  )
  const [prepNotes, setPrepNotes] = React.useState<string>(
    item?.application.interviewDetails?.prepNotes ?? ""
  )
  const [confirmingDelete, setConfirmingDelete] = React.useState(false)

  React.useEffect(() => {
    if (!item) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [item, onClose])

  if (!item) return null

  const { application, job } = item
  const title = job?.title ?? "Opportunity Unavailable"
  const companyName = job?.companyName ?? "Unknown Company"
  const statusStyle = APPLICATION_STATUS_STYLES[status]

  const hasExistingInterviewData = Boolean(
    scheduledAt.trim() || round.trim() || interviewType || prepNotes.trim()
  )
  const showInterviewSection = status === "Interview" || hasExistingInterviewData

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const nextInterview: InterviewDetails | undefined =
      scheduledAt.trim() || round.trim() || interviewType || prepNotes.trim()
        ? {
            scheduledAt: scheduledAt.trim() || undefined,
            round: round.trim() || undefined,
            interviewType: interviewType || undefined,
            prepNotes: prepNotes.trim() || undefined,
          }
        : undefined

    const ok = await onSave(application.id, {
      status,
      notes,
      interviewDetails: nextInterview,
    })
    if (ok) onClose()
  }

  const handleConfirmDelete = async () => {
    const ok = await onDelete(application.id)
    if (ok) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Manage application for ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyAvatar companyName={companyName} companyLogo={job?.companyLogo} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg sm:text-xl font-bold text-foreground truncate">
                  {title}
                </h2>
                <Badge variant="outline" className={cn("text-xs", statusStyle.badgeClass)}>
                  {status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{companyName}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close application details"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Job Metadata Summary */}
          <div className="rounded-xl border border-border/70 bg-secondary/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {job?.employmentType && (
                <span className="inline-flex items-center gap-1 text-foreground font-medium">
                  <Briefcase className="h-3.5 w-3.5 text-primary" />
                  {job.employmentType}
                </span>
              )}
              {job?.workMode && (
                <span className="inline-flex items-center gap-1">
                  <Laptop className="h-3.5 w-3.5" />
                  {job.workMode}
                </span>
              )}
              {job?.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {job.location}
                </span>
              )}
              {job && (
                <span className="font-semibold text-success">
                  {formatCompensation(
                    job.salaryMin,
                    job.salaryMax,
                    job.currency,
                    job.employmentType
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground pt-2 border-t border-border/60">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Applied {formatCalendarDate(application.appliedAt)}
                </span>
                <span>Updated {formatRelativeDate(application.lastUpdatedAt)}</span>
                <span className="font-mono text-[11px]">ID: {application.id}</span>
              </div>
              {job && (
                <Link
                  href={`/jobs/${job.id}`}
                  className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
                >
                  View Job Posting
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>

          {/* Application Status */}
          <div className="space-y-2">
            <Label htmlFor="application-status-select">Application Status</Label>
            <select
              id="application-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {ALL_APPLICATION_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* Interview Details (when Interview or already populated) */}
          {showInterviewSection && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-primary" />
                <h3 className="font-heading text-sm font-semibold text-foreground">
                  Interview Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="interview-datetime">Interview Date & Time</Label>
                  <Input
                    id="interview-datetime"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="interview-type">Interview Type</Label>
                  <select
                    id="interview-type"
                    value={interviewType}
                    onChange={(e) =>
                      setInterviewType(e.target.value as InterviewType | "")
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Select type...</option>
                    {INTERVIEW_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="interview-round">Interview Round</Label>
                <Input
                  id="interview-round"
                  placeholder="e.g. Round 1 — DSA & React Coding"
                  value={round}
                  onChange={(e) => setRound(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="interview-prep-notes">Preparation Notes</Label>
                <textarea
                  id="interview-prep-notes"
                  rows={3}
                  placeholder="Topics to revise, questions to ask the interviewer, links..."
                  value={prepNotes}
                  onChange={(e) => setPrepNotes(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
            </div>
          )}

          {/* Personal Notes */}
          <div className="space-y-2">
            <Label htmlFor="application-personal-notes">Personal Notes</Label>
            <textarea
              id="application-personal-notes"
              rows={3}
              placeholder="Referral contact, follow-up dates, compensation notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border">
            {confirmingDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-error">
                  Delete this record?
                </span>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={isSaving}
                  onClick={handleConfirmDelete}
                >
                  Confirm Delete
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => setConfirmingDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={() => setConfirmingDelete(true)}
                className="text-error border-error/30 hover:bg-error/10 hover:text-error"
              >
                <Trash2 className="h-4 w-4" />
                Delete Application
              </Button>
            )}

            <div className="flex items-center gap-2.5 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
