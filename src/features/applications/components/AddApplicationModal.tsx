"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  ApplicationStatus,
  InterviewDetails,
  InterviewType,
} from "@/features/applications/types/application"
import { ALL_APPLICATION_STATUSES } from "@/features/applications/utils/applicationCalculations"
import type { Job } from "@/features/jobs/types/job"
import { Info, PlusCircle, Video, X } from "lucide-react"

interface AddApplicationModalProps {
  open: boolean
  jobs: Job[]
  appliedJobIds: Set<string>
  isSaving?: boolean
  onClose: () => void
  onCreate: (input: {
    jobId: string
    status?: ApplicationStatus
    notes?: string
    interviewDetails?: InterviewDetails
  }) => Promise<boolean>
}

const INTERVIEW_TYPES: InterviewType[] = [
  "Technical",
  "HR",
  "Behavioral",
  "System Design",
  "Managerial",
  "Assignment",
]

export function AddApplicationModal({
  open,
  jobs,
  appliedJobIds,
  isSaving = false,
  onClose,
  onCreate,
}: AddApplicationModalProps) {
  const availableJobs = React.useMemo(
    () => jobs.filter((job) => job.isActive && !appliedJobIds.has(job.id)),
    [jobs, appliedJobIds]
  )

  const [jobId, setJobId] = React.useState<string>(() => availableJobs[0]?.id ?? "")
  const [status, setStatus] = React.useState<ApplicationStatus>("Applied")
  const [notes, setNotes] = React.useState("")
  const [scheduledAt, setScheduledAt] = React.useState("")
  const [round, setRound] = React.useState("")
  const [interviewType, setInterviewType] = React.useState<InterviewType | "">("")
  const [prepNotes, setPrepNotes] = React.useState("")

  React.useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!jobId) return

    const interviewDetails: InterviewDetails | undefined =
      status === "Interview" &&
      (scheduledAt.trim() || round.trim() || interviewType || prepNotes.trim())
        ? {
            scheduledAt: scheduledAt.trim() || undefined,
            round: round.trim() || undefined,
            interviewType: interviewType || undefined,
            prepNotes: prepNotes.trim() || undefined,
          }
        : undefined

    const ok = await onCreate({
      jobId,
      status,
      notes,
      interviewDetails,
    })
    if (ok) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add application from Jobs catalog"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-bold">Add Tracked Application</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {availableJobs.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground space-y-2">
              <p className="font-medium text-foreground">
                You already have tracked applications for every opportunity in the catalog.
              </p>
              <p>
                Duplicate applications for the same job are prevented automatically.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="manual-job-select">Select Opportunity (Jobs Catalog)</Label>
                <select
                  id="manual-job-select"
                  value={jobId}
                  onChange={(e) => setJobId(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {jobs
                    .filter((job) => job.isActive)
                    .map((job) => {
                      const alreadyApplied = appliedJobIds.has(job.id)
                      return (
                        <option
                          key={job.id}
                          value={job.id}
                          disabled={alreadyApplied}
                        >
                          {job.title} — {job.companyName} ({job.employmentType})
                          {alreadyApplied ? " [Already Applied]" : ""}
                        </option>
                      )
                    })}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="manual-status-select">Initial Status</Label>
                <select
                  id="manual-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {ALL_APPLICATION_STATUSES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {status === "Interview" && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Video className="h-4 w-4 text-primary" />
                    Interview Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="manual-interview-dt">Date & Time</Label>
                      <Input
                        id="manual-interview-dt"
                        type="datetime-local"
                        value={scheduledAt}
                        onChange={(e) => setScheduledAt(e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="manual-interview-type">Type</Label>
                      <select
                        id="manual-interview-type"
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
                  <div className="space-y-1">
                    <Label htmlFor="manual-interview-round">Round</Label>
                    <Input
                      id="manual-interview-round"
                      placeholder="e.g. Round 1 — Technical"
                      value={round}
                      onChange={(e) => setRound(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="manual-interview-prep">Preparation Notes</Label>
                    <textarea
                      id="manual-interview-prep"
                      rows={2}
                      placeholder="Focus areas..."
                      value={prepNotes}
                      onChange={(e) => setPrepNotes(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="manual-notes">Personal Notes (Optional)</Label>
                <textarea
                  id="manual-notes"
                  rows={3}
                  placeholder="Application link, referral details, or follow-up reminder..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="rounded-lg border border-border bg-secondary/40 p-3 flex items-start gap-2 text-xs text-muted-foreground">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Applications are recorded locally in CampusPro and shared directly
                  with Jobs & Dashboard.
                </span>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {availableJobs.length > 0 && (
              <Button type="submit" disabled={isSaving || !jobId}>
                {isSaving ? "Adding..." : "Add Application"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
