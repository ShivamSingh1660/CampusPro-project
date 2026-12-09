"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { InterviewCalendar } from "@/features/interviews/components/InterviewCalendar"
import { InterviewChecklistCard } from "@/features/interviews/components/InterviewChecklistCard"
import { InterviewDetailModal } from "@/features/interviews/components/InterviewDetailModal"
import { InterviewPrepWorkspace } from "@/features/interviews/components/InterviewPrepWorkspace"
import { useInterviewHub } from "@/features/interviews/hooks/useInterviewHub"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Sparkles,
  Users,
  Video,
} from "lucide-react"

function formatInterviewDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function InterviewHubPage() {
  const {
    questions,
    practiceByQuestionId,
    checklistByApplicationId,
    scheduled,
    upcoming,
    completed,
    awaitingSchedule,
    metrics,
    isLoading,
    isSaving,
    error,
    refresh,
    updateScheduledInterview,
    saveQuestionPractice,
    toggleChecklistItem,
    toggleQuestionBookmark,
  } = useInterviewHub()

  const [selectedApplicationId, setSelectedApplicationId] = React.useState<string | null>(
    null
  )

  const selectedTrackedItem = React.useMemo(() => {
    if (!selectedApplicationId) return null
    const fromScheduled = scheduled.find(
      (item) => item.application.id === selectedApplicationId
    )
    if (fromScheduled) {
      return { application: fromScheduled.application, job: fromScheduled.job }
    }
    return (
      awaitingSchedule.find((item) => item.application.id === selectedApplicationId) ??
      null
    )
  }, [awaitingSchedule, scheduled, selectedApplicationId])

  const nextUp = metrics.nextUp

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Interview Preparation Hub
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Stay synced with scheduled interviews, complete prep checklists, and rehearse
            HR, Technical, and Behavioral answers.
          </p>
        </div>

        <Link href="/applications" className="w-full md:w-auto">
          <Button type="button" variant="outline" className="w-full md:w-auto">
            <FileText className="h-4 w-4" />
            Application Tracker
          </Button>
        </Link>
      </div>

      {/* Top Calculated Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricTile
          label="Upcoming Interviews"
          value={metrics.upcomingCount}
          sublabel="Synced from Applications"
          icon={<Video className="h-4 w-4 text-primary" />}
        />
        <MetricTile
          label="Interviews This Week"
          value={metrics.thisWeekCount}
          sublabel="Next 7 days"
          icon={<CalendarClock className="h-4 w-4 text-info" />}
        />
        <MetricTile
          label="Completed Interviews"
          value={metrics.completedCount}
          sublabel="Past scheduled rounds"
          icon={<CheckCircle2 className="h-4 w-4 text-success" />}
        />
        <MetricTile
          label="Pending Preparation"
          value={metrics.pendingPrepCount}
          sublabel="Upcoming with open checklist"
          icon={<ClipboardList className="h-4 w-4 text-warning" />}
        />
      </div>

      {error ? (
        <Card className="border-error/30 bg-error/5">
          <CardContent className="p-8 text-center space-y-3">
            <p className="font-semibold text-error">Unable to load interviews</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" variant="outline" onClick={refresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      ) : (
        <>
          {/* Next Up Interview Spotlight */}
          <Card className="border-primary/25 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-5 sm:p-6">
              {nextUp ? (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <CompanyAvatar
                      companyName={nextUp.companyName}
                      companyLogo={nextUp.job?.companyLogo}
                      size="lg"
                    />
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default" className="text-xs gap-1">
                          <Sparkles className="h-3 w-3" />
                          Next Up Interview
                        </Badge>
                        {nextUp.interviewType && (
                          <Badge variant="secondary" className="text-xs">
                            {nextUp.interviewType}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {nextUp.round}
                        </Badge>
                      </div>

                      <h2 className="font-heading text-xl font-bold text-foreground truncate">
                        {nextUp.jobTitle} — {nextUp.companyName}
                      </h2>

                      <p className="text-sm font-medium text-primary flex items-center gap-1.5">
                        <Clock className="h-4 w-4 shrink-0" />
                        {formatInterviewDateTime(nextUp.timestamp)}
                      </p>

                      {nextUp.prepNotes && (
                        <p className="text-sm text-muted-foreground line-clamp-2 pt-0.5">
                          <strong>Prep notes:</strong> {nextUp.prepNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Button
                      type="button"
                      onClick={() => setSelectedApplicationId(nextUp.application.id)}
                    >
                      Open Details & Checklist
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      No upcoming interviews scheduled
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Set an application status to <strong>Interview</strong> with a
                      date and time in Application Tracker—it will appear here
                      automatically.
                    </p>
                  </div>
                  <Link href="/applications" className="shrink-0">
                    <Button type="button" variant="outline">
                      Schedule in Application Tracker
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Interview Calendar */}
          <InterviewCalendar
            scheduled={scheduled}
            upcoming={upcoming}
            completed={completed}
            awaitingSchedule={awaitingSchedule}
            onSelectInterview={setSelectedApplicationId}
          />

          {/* Per-Interview Preparation Checklists */}
          {upcoming.length > 0 && (
            <section aria-label="Interview Preparation Checklists" className="space-y-4">
              <div>
                <h2 className="font-heading text-xl font-bold flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  Scheduled Interview Checklists
                </h2>
                <p className="text-sm text-muted-foreground">
                  Checklist progress is linked directly to each scheduled application ID.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map((interview) => {
                  const record = checklistByApplicationId.get(interview.application.id)
                  return (
                    <InterviewChecklistCard
                      key={interview.application.id}
                      applicationId={interview.application.id}
                      title={`${interview.companyName} — ${interview.round}`}
                      subtitle={`${interview.jobTitle} • ${formatInterviewDateTime(
                        interview.timestamp
                      )}`}
                      completedKeys={record?.completedKeys ?? []}
                      onToggleItem={toggleChecklistItem}
                      compact
                    />
                  )
                })}
              </div>
            </section>
          )}

          {/* Practice Workspace (HR, Technical, Behavioral) */}
          <InterviewPrepWorkspace
            questions={questions}
            practiceByQuestionId={practiceByQuestionId}
            practicedCount={metrics.practicedCount}
            needsImprovementCount={metrics.needsImprovementCount}
            completionPercent={metrics.practiceCompletionPercent}
            isSaving={isSaving}
            onSavePractice={saveQuestionPractice}
            onToggleBookmark={toggleQuestionBookmark}
          />
        </>
      )}

      {/* Interview Detail & Edit Modal (syncs directly with ApplicationService) */}
      {selectedTrackedItem && (
        <InterviewDetailModal
          key={`${selectedTrackedItem.application.id}-${selectedTrackedItem.application.lastUpdatedAt}`}
          item={selectedTrackedItem}
          completedChecklistKeys={
            checklistByApplicationId.get(selectedTrackedItem.application.id)
              ?.completedKeys ?? []
          }
          isSaving={isSaving}
          onClose={() => setSelectedApplicationId(null)}
          onSaveInterview={updateScheduledInterview}
          onToggleChecklistItem={toggleChecklistItem}
        />
      )}
    </div>
  )
}

function MetricTile({
  label,
  value,
  sublabel,
  icon,
}: {
  label: string
  value: number
  sublabel: string
  icon: React.ReactNode
}) {
  return (
    <Card className="border-border/80 bg-card/70 shadow-sm">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span className="truncate">{label}</span>
          <span className="shrink-0">{icon}</span>
        </div>
        <p className="text-2xl font-bold font-heading text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground truncate">{sublabel}</p>
      </CardContent>
    </Card>
  )
}
