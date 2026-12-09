"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompanyDetail } from "@/features/companies/hooks/useCompanyDetail"
import {
  COMPANY_PREP_CHECKLIST_ITEMS,
  type CompanyNoteItem,
  type CompanyPrepStatus,
} from "@/features/companies/types/company"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { formatCalendarDate, formatCompensation, formatRelativeDate } from "@/shared/utils/formatters"
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Code2,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Info,
  MessageSquareText,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react"

interface CompanyDetailPageProps {
  companyId: string
}

const PREP_STATUS_OPTIONS: CompanyPrepStatus[] = [
  "Not Started",
  "Preparing",
  "Ready",
]

export function CompanyDetailPage({ companyId }: CompanyDetailPageProps) {
  const {
    data,
    isLoading,
    isSaving,
    error,
    toggleBookmark,
    updateStatus,
    toggleChecklistItem,
    addNote,
    updateNote,
    deleteNote,
    saveUserSelectionNotes,
    refresh,
  } = useCompanyDetail(companyId)

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Company Workspace</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="max-w-2xl mx-auto border-border/80 bg-card/80 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="text-lg font-semibold text-foreground">Company not found</p>
          <p className="text-sm text-muted-foreground">
            This company ID is not present in the current Jobs catalog.
          </p>
          <Link href="/companies">
            <Button type="button" variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Companies Directory
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  const {
    company,
    userPrep,
    checklistCompletionPercent,
    companyApplications,
    linkedPrepTopics,
    linkedHrQuestions,
  } = data

  const trackedInterviews = companyApplications.filter(
    (entry) =>
      entry.application.status === "Interview" &&
      entry.application.interviewDetails?.scheduledAt
  )

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <Link href="/companies">
          <Button type="button" variant="ghost" size="sm" className="-ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Companies Directory
          </Button>
        </Link>
      </div>

      {/* Company Hero Header */}
      <Card className="border-primary/25 bg-card/85 shadow-sm">
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <CompanyAvatar
                companyName={company.companyName}
                companyLogo={company.companyLogo}
                size="lg"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
                    {company.companyName}
                  </h1>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    Verified Catalog Profile
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {company.industry} • {company.size} •{" "}
                  {company.locations.join(", ")}
                </p>
                {company.website && (
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    <span>{company.website}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Company preparation status"
                disabled={isSaving}
                value={userPrep.status}
                onChange={(e) =>
                  void updateStatus(e.target.value as CompanyPrepStatus)
                }
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {PREP_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    Status: {status}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant={userPrep.bookmarked ? "default" : "outline"}
                size="sm"
                disabled={isSaving}
                onClick={() => void toggleBookmark()}
              >
                {userPrep.bookmarked ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Save Company
                  </>
                )}
              </Button>
            </div>
          </div>

          <p className="text-sm text-foreground/90 leading-relaxed">{company.about}</p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-muted-foreground mr-1">
              Required Skills:
            </span>
            {company.requiredSkills.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Opportunities from Jobs Module */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-primary" />
                    Available Opportunities ({company.activeJobs.length})
                  </CardTitle>
                  <CardDescription>
                    Live roles from the Jobs &amp; Internships catalog
                  </CardDescription>
                </div>
                <Link href="/jobs">
                  <Button type="button" variant="outline" size="sm">
                    View All Jobs
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {company.activeJobs.length > 0 ? (
                company.activeJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-xl border border-border/80 bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">
                        {job.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {job.employmentType} • {job.workMode} • {job.location} •{" "}
                        {job.experience}
                      </p>
                      <p className="text-xs font-medium text-primary">
                        {formatCompensation(
                          job.salaryMin,
                          job.salaryMax,
                          job.currency,
                          job.employmentType
                        )}
                      </p>
                    </div>

                    <Link href="/jobs" className="shrink-0">
                      <Button type="button" variant="secondary" size="sm">
                        Open in Jobs
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No active jobs listed for this company currently.
                </p>
              )}
            </CardContent>
          </Card>

          {/* User's Applications to this Company */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Your Applications ({companyApplications.length})
                  </CardTitle>
                  <CardDescription>
                    Synced directly from your Application Tracker
                  </CardDescription>
                </div>
                <Link href="/applications">
                  <Button type="button" variant="outline" size="sm">
                    Open Tracker
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {companyApplications.length > 0 ? (
                companyApplications.map(({ application, job }) => (
                  <div
                    key={application.id}
                    className="rounded-xl border border-border/80 bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-foreground">
                          {job.title}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {application.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Applied {formatCalendarDate(application.appliedAt)} • Updated{" "}
                        {formatRelativeDate(application.lastUpdatedAt)}
                      </p>
                      {application.interviewDetails?.scheduledAt && (
                        <p className="text-xs text-primary font-medium">
                          {application.interviewDetails.round || "Interview"} scheduled:{" "}
                          {formatCalendarDate(application.interviewDetails.scheduledAt)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Link href="/applications">
                        <Button type="button" variant="outline" size="sm">
                          Application Details
                        </Button>
                      </Link>
                      {application.status === "Interview" && (
                        <Link href="/interviews">
                          <Button type="button" variant="secondary" size="sm">
                            Interview Hub
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-border p-5 text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    You have not applied to any role at {company.companyName} yet.
                  </p>
                  <Link href="/jobs">
                    <Button type="button" variant="outline" size="sm">
                      Explore Roles &amp; Apply
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selection Process & Interview Rounds (Honest Verified vs User Notes) */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                Selection Process &amp; Interview Rounds
              </CardTitle>
              <CardDescription>
                Clear distinction between verified catalog data, tracked rounds, and
                your personal notes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border/70 bg-secondary/25 p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-foreground">
                  Official Selection Process Status
                </p>
                {company.verifiedSelectionProcess ? (
                  <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
                    {company.verifiedSelectionProcess.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Unavailable — official selection process and interview round
                    details have not been verified in the current company catalog. No
                    unverified hiring patterns are displayed.
                  </p>
                )}
              </div>

              {trackedInterviews.length > 0 && (
                <div className="rounded-lg border border-primary/25 bg-primary/5 p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    Your Tracked Interview Rounds (from Application Tracker)
                  </p>
                  <ul className="space-y-1 text-xs text-foreground/90">
                    {trackedInterviews.map(({ application, job }) => (
                      <li key={application.id}>
                        • {job.title}:{" "}
                        {application.interviewDetails?.round || "Interview Round"}{" "}
                        {application.interviewDetails?.interviewType
                          ? `(${application.interviewDetails.interviewType})`
                          : ""}{" "}
                        —{" "}
                        {formatCalendarDate(
                          application.interviewDetails?.scheduledAt || ""
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <SelectionProcessUserNotesForm
                key={`${companyId}::sel::${userPrep.updatedAt}`}
                initialValue={userPrep.userSelectionNotes}
                isSaving={isSaving}
                onSave={(notes) => void saveUserSelectionNotes(notes)}
              />
            </CardContent>
          </Card>

          {/* Linked Technical Topics & Coding */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Linked Technical Preparation Topics
                  </CardTitle>
                  <CardDescription>
                    Matched by required skills directly to existing Preparation Hub topic
                    IDs
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Link href="/coding">
                    <Button type="button" variant="outline" size="sm">
                      <Code2 className="h-3.5 w-3.5" />
                      Coding Practice
                    </Button>
                  </Link>
                  <Link href="/preparation">
                    <Button type="button" variant="outline" size="sm">
                      Preparation Hub
                    </Button>
                  </Link>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {linkedPrepTopics.map((topic) => (
                <Link
                  key={topic.topicId}
                  href={`/preparation/${topic.subjectId}`}
                  className="rounded-xl border border-border/80 bg-background/60 p-3.5 hover:border-primary/40 transition-colors space-y-2 block"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground leading-snug">
                      {topic.topicName}
                    </p>
                    <Badge
                      variant={
                        topic.progressStatus === "completed"
                          ? "success"
                          : topic.progressStatus === "in_progress"
                          ? "warning"
                          : "outline"
                      }
                      className="text-[10px] shrink-0"
                    >
                      {topic.progressStatus === "completed"
                        ? "Completed"
                        : topic.progressStatus === "in_progress"
                        ? `${topic.progressPercent}%`
                        : "Not Started"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Matched: {topic.matchedSkills.join(", ")}
                  </p>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Linked HR & Behavioral Questions */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <MessageSquareText className="h-4 w-4 text-primary" />
                    HR &amp; Behavioral Practice Questions
                  </CardTitle>
                  <CardDescription>
                    Linked to shared Interview Hub and Communication Studio question IDs
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Link href="/communication">
                    <Button type="button" variant="outline" size="sm">
                      Communication Studio
                    </Button>
                  </Link>
                  <Link href="/interviews">
                    <Button type="button" variant="outline" size="sm">
                      <Users className="h-3.5 w-3.5" />
                      Interview Hub
                    </Button>
                  </Link>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {linkedHrQuestions.map((q) => (
                <Link
                  key={q.questionId}
                  href="/communication"
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/60 px-3.5 py-2.5 hover:border-primary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {q.question}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{q.category}</p>
                  </div>
                  <Badge
                    variant={
                      q.practiceStatus === "Practiced"
                        ? "success"
                        : q.practiceStatus === "Needs Improvement"
                        ? "warning"
                        : "outline"
                    }
                    className="text-[10px] shrink-0"
                  >
                    {q.practiceStatus}
                  </Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Sticky Column: Checklist + Personal Notes */}
        <div className="space-y-6">
          {/* Company Preparation Checklist */}
          <Card className="border-border/80 bg-card/85">
            <CardHeader className="pb-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  Preparation Checklist
                </CardTitle>
                <Badge variant="secondary">{checklistCompletionPercent}%</Badge>
              </div>
              <Progress
                value={checklistCompletionPercent}
                className="h-2 bg-secondary [&>div]:bg-primary"
              />
            </CardHeader>
            <CardContent className="space-y-2">
              {COMPANY_PREP_CHECKLIST_ITEMS.map((item) => {
                const checked = userPrep.checklistCompletedKeys.includes(item.key)
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    disabled={isSaving}
                    onClick={() => void toggleChecklistItem(item.key)}
                    className="w-full text-left flex items-center gap-3 rounded-lg border border-border/70 bg-background/60 px-3 py-2.5 text-sm cursor-pointer hover:border-primary/40 transition-colors"
                  >
                    {checked ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span
                      className={
                        checked
                          ? "line-through text-muted-foreground flex-1"
                          : "text-foreground flex-1"
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Personal Notes */}
          <CompanyPersonalNotesCard
            notes={userPrep.notes}
            isSaving={isSaving}
            onAddNote={addNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
          />
        </div>
      </div>
    </div>
  )
}

function SelectionProcessUserNotesForm({
  initialValue,
  isSaving,
  onSave,
}: {
  initialValue: string
  isSaving: boolean
  onSave: (notes: string) => void
}) {
  const [text, setText] = React.useState(initialValue)

  return (
    <div className="space-y-2">
      <label
        htmlFor="user_selection_notes"
        className="text-xs font-semibold text-foreground block"
      >
        User-Provided Interview Round / Selection Notes
      </label>
      <textarea
        id="user_selection_notes"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Optionally record interview round details you learned from recruiters or seniors..."
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
      />
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={() => onSave(text)}
        >
          <Save className="h-3.5 w-3.5" />
          Save Selection Notes
        </Button>
      </div>
    </div>
  )
}

function CompanyPersonalNotesCard({
  notes,
  isSaving,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: {
  notes: CompanyNoteItem[]
  isSaving: boolean
  onAddNote: (content: string) => Promise<boolean>
  onUpdateNote: (noteId: string, content: string) => Promise<boolean>
  onDeleteNote: (noteId: string) => Promise<void>
}) {
  const [newContent, setNewContent] = React.useState("")
  const [editingNoteId, setEditingNoteId] = React.useState<string | null>(null)
  const [editingText, setEditingText] = React.useState("")

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newContent.trim()) return
    const ok = await onAddNote(newContent)
    if (ok) setNewContent("")
  }

  return (
    <Card className="border-border/80 bg-card/85">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Personal Company Notes</CardTitle>
        <CardDescription>
          Private notes, company insights, and questions for interviewers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={(e) => void handleAdd(e)} className="space-y-2">
          <textarea
            aria-label="Add personal company note"
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Write a personal note about this company..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
          />
          <Button
            type="submit"
            size="sm"
            disabled={isSaving || !newContent.trim()}
            className="w-full"
          >
            <Plus className="h-4 w-4" />
            Add Note
          </Button>
        </form>

        <div className="space-y-2.5">
          {notes.length > 0 ? (
            notes.map((note) => {
              const isEditing = editingNoteId === note.id
              return (
                <div
                  key={note.id}
                  className="rounded-lg border border-border/70 bg-background/60 p-3 space-y-2"
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingNoteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSaving || !editingText.trim()}
                          onClick={() => {
                            void onUpdateNote(note.id, editingText).then((ok) => {
                              if (ok) setEditingNoteId(null)
                            })
                          }}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-foreground whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{formatRelativeDate(note.updatedAt)}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Edit note"
                            onClick={() => {
                              setEditingNoteId(note.id)
                              setEditingText(note.content)
                            }}
                            className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete note"
                            onClick={() => void onDeleteNote(note.id)}
                            className="p-1 rounded hover:bg-error/10 text-muted-foreground hover:text-error cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )
            })
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No personal notes saved yet for this company.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
