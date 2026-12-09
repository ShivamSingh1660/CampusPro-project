"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import type {
  PreparationProgressRecord,
  PreparationTopicStatus,
} from "@/features/analytics/types/analytics"
import type {
  PreparationSubject,
  PreparationTopic,
} from "@/features/preparation/data/preparationSyllabus"
import type { UpdateTopicProgressParams } from "@/features/preparation/services/preparationService"
import { cn } from "@/lib/utils"
import { formatCalendarDate } from "@/shared/utils/formatters"
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Lightbulb,
  Save,
  X,
} from "lucide-react"

interface TopicDetailModalProps {
  topic: PreparationTopic
  subject: PreparationSubject
  record?: PreparationProgressRecord
  isSaving?: boolean
  onClose: () => void
  onSave: (params: UpdateTopicProgressParams) => Promise<boolean>
  onToggleBookmark?: (nextBookmarked: boolean) => Promise<void>
}

const STATUS_OPTIONS: Array<{ value: PreparationTopicStatus; label: string }> = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
]

export function TopicDetailModal({
  topic,
  subject,
  record,
  isSaving = false,
  onClose,
  onSave,
  onToggleBookmark,
}: TopicDetailModalProps) {
  const [status, setStatus] = React.useState<PreparationTopicStatus>(
    record?.status ?? "not_started"
  )
  const [progressPercent, setProgressPercent] = React.useState<number>(
    record?.progressPercent ?? 0
  )
  const [markedForRevision, setMarkedForRevision] = React.useState<boolean>(
    record?.markedForRevision ?? false
  )
  const [notes, setNotes] = React.useState<string>(record?.notes ?? "")
  const [revisionNotes, setRevisionNotes] = React.useState<string>(
    record?.revisionNotes ?? ""
  )

  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [onClose])

  const handleStatusChange = (nextStatus: PreparationTopicStatus) => {
    setStatus(nextStatus)
    if (nextStatus === "completed") {
      setProgressPercent(100)
    } else if (nextStatus === "not_started") {
      setProgressPercent(0)
    } else if (progressPercent === 0 || progressPercent === 100) {
      setProgressPercent(50)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await onSave({
      topic,
      subject,
      status,
      progressPercent,
      markedForRevision,
      notes,
      revisionNotes,
    })
    if (ok) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Study topic: ${topic.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-6 py-4 backdrop-blur-md">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {subject.name}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {subject.type}
              </Badge>
            </div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              {topic.name}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onToggleBookmark && (
              <Button
                type="button"
                variant={record?.bookmarked ? "default" : "outline"}
                size="sm"
                onClick={() => void onToggleBookmark(!record?.bookmarked)}
              >
                {record?.bookmarked ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Bookmark
                  </>
                )}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close topic modal"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Structured Learning Resources */}
          <div className="rounded-xl border border-border/70 bg-secondary/25 p-5 space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-primary" />
                Notes & Concept Explanation
              </h3>
              <p className="text-sm text-foreground leading-relaxed">
                {topic.explanation}
              </p>
            </div>

            {topic.importantConcepts.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-warning" />
                  Important Concepts
                </h4>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {topic.importantConcepts.map((concept) => (
                    <li key={concept} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {topic.practiceRecommendations.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Practice Recommendations
                </h4>
                <div className="flex flex-wrap gap-2">
                  {topic.practiceRecommendations.map((rec) => (
                    <Link key={rec.label} href={rec.href} onClick={onClose}>
                      <Button type="button" variant="outline" size="sm" className="gap-1.5">
                        {rec.label}
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground flex items-start gap-2">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  External reference videos/articles are not attached for this topic yet.
                  Use the concept summary and personal notes below to track your study.
                </span>
              </div>
            )}
          </div>

          {/* Dates & Revision Flag */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Last studied:{" "}
                <strong className="text-foreground">
                  {record?.lastStudiedAt
                    ? formatCalendarDate(record.lastStudiedAt)
                    : "Not yet"}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                Last completed:{" "}
                <strong className="text-foreground">
                  {record?.lastCompletedAt
                    ? formatCalendarDate(record.lastCompletedAt)
                    : "Not yet"}
                </strong>
              </span>
            </div>

            <Button
              type="button"
              variant={markedForRevision ? "default" : "outline"}
              size="sm"
              aria-pressed={markedForRevision}
              onClick={() => setMarkedForRevision((prev) => !prev)}
              className={cn(
                markedForRevision && "bg-warning text-warning-foreground hover:bg-warning/90"
              )}
            >
              {markedForRevision ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  Marked for Revision
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Mark for Revision
                </>
              )}
            </Button>
          </div>

          {/* Status & Progress Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="topic-status-select">Topic Status</Label>
              <select
                id="topic-status-select"
                value={status}
                onChange={(e) =>
                  handleStatusChange(e.target.value as PreparationTopicStatus)
                }
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="topic-progress-range">Study Progress</Label>
                <span className="text-xs font-bold text-primary">{progressPercent}%</span>
              </div>
              <input
                id="topic-progress-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={progressPercent}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  setProgressPercent(val)
                  if (val === 100) setStatus("completed")
                  else if (val === 0) setStatus("not_started")
                  else setStatus("in_progress")
                }}
                className="w-full accent-primary cursor-pointer mt-2"
              />
            </div>
          </div>

          {/* Personal Notes & Revision Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="topic-personal-notes">Personal Study Notes</Label>
              <textarea
                id="topic-personal-notes"
                rows={4}
                placeholder="Key formulas, code snippets, edge cases you want to remember..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="topic-revision-notes">Revision Notes</Label>
              <textarea
                id="topic-revision-notes"
                rows={4}
                placeholder="Quick 2-minute bullet points to revise right before an interview..."
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
            {status !== "completed" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={async () => {
                  const ok = await onSave({
                    topic,
                    subject,
                    status: "completed",
                    progressPercent: 100,
                    markedForRevision,
                    notes,
                    revisionNotes,
                  })
                  if (ok) onClose()
                }}
                className="border-success/30 text-success hover:bg-success/10 hover:text-success"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark Completed
              </Button>
            ) : (
              <span className="text-xs font-medium text-success flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Topic marked as completed
              </span>
            )}

            <div className="flex items-center gap-2.5 ml-auto">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                <Save className="h-4 w-4" />
                {isSaving ? "Saving..." : "Save Progress"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
