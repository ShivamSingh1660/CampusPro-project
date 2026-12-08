"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type {
  ApplicationStatus,
  InterviewDetails,
  InterviewType,
  UpdateApplicationInput,
} from "@/features/applications/types/application"
import { ALL_APPLICATION_STATUSES } from "@/features/applications/utils/applicationCalculations"
import { InterviewChecklistCard } from "@/features/interviews/components/InterviewChecklistCard"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { ExternalLink, Video, X } from "lucide-react"

interface InterviewDetailModalProps {
  item: TrackedApplication | null
  completedChecklistKeys: string[]
  isSaving?: boolean
  onClose: () => void
  onSaveInterview: (
    applicationId: string,
    patch: UpdateApplicationInput
  ) => Promise<boolean>
  onToggleChecklistItem: (applicationId: string, itemKey: string) => void
}

const INTERVIEW_TYPES: InterviewType[] = [
  "Technical",
  "HR",
  "Behavioral",
  "System Design",
  "Managerial",
  "Assignment",
]

export function InterviewDetailModal({
  item,
  completedChecklistKeys,
  isSaving = false,
  onClose,
  onSaveInterview,
  onToggleChecklistItem,
}: InterviewDetailModalProps) {
  const [status, setStatus] = React.useState<ApplicationStatus>(
    item?.application.status ?? "Interview"
  )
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const nextDetails: InterviewDetails | undefined =
      scheduledAt.trim() || round.trim() || interviewType || prepNotes.trim()
        ? {
            scheduledAt: scheduledAt.trim() || undefined,
            round: round.trim() || undefined,
            interviewType: interviewType || undefined,
            prepNotes: prepNotes.trim() || undefined,
          }
        : undefined

    const ok = await onSaveInterview(application.id, {
      status,
      interviewDetails: nextDetails,
    })
    if (ok) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Interview details for ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyAvatar companyName={companyName} companyLogo={job?.companyLogo} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg sm:text-xl font-bold truncate">
                  {title}
                </h2>
                <Badge variant="secondary" className="text-xs">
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
            aria-label="Close interview details"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-mono">Application ID: {application.id}</span>
            <div className="flex items-center gap-3">
              {job && (
                <Link
                  href={`/jobs/${job.id}`}
                  className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
                >
                  Job Posting
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
              <Link
                href="/applications"
                className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
              >
                Open in Tracker
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Schedule & Details Form (updates ApplicationService directly) */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Video className="h-4 w-4 text-primary" />
                Schedule & Round Details (Synced with Applications Tracker)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="hub-interview-status">Application Status</Label>
                  <select
                    id="hub-interview-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {ALL_APPLICATION_STATUSES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="hub-interview-datetime">Interview Date & Time</Label>
                  <Input
                    id="hub-interview-datetime"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="hub-interview-round">Interview Round</Label>
                  <Input
                    id="hub-interview-round"
                    placeholder="e.g. Round 1 — Technical"
                    value={round}
                    onChange={(e) => setRound(e.target.value)}
                    className="bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="hub-interview-type">Interview Type</Label>
                  <select
                    id="hub-interview-type"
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
                <Label htmlFor="hub-interview-prep">Preparation Notes</Label>
                <textarea
                  id="hub-interview-prep"
                  rows={3}
                  placeholder="Topics to revise, interviewer questions, meeting notes..."
                  value={prepNotes}
                  onChange={(e) => setPrepNotes(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <Button type="button" variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Interview Details"}
                </Button>
              </div>
            </div>
          </form>

          {/* Linked Checklist */}
          <InterviewChecklistCard
            applicationId={application.id}
            title={`Checklist for ${companyName}`}
            subtitle={title}
            completedKeys={completedChecklistKeys}
            onToggleItem={onToggleChecklistItem}
          />
        </div>
      </div>
    </div>
  )
}
