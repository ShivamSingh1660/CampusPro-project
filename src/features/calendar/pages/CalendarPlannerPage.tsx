"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ReminderModal } from "@/features/calendar/components/ReminderModal"
import { StudySessionModal } from "@/features/calendar/components/StudySessionModal"
import { UnifiedCalendarGrid } from "@/features/calendar/components/UnifiedCalendarGrid"
import { UpcomingAgendaPanel } from "@/features/calendar/components/UpcomingAgendaPanel"
import { useCalendarWorkspace } from "@/features/calendar/hooks/useCalendarWorkspace"
import type {
  CalendarReminderRecord,
  StudySessionRecord,
  UnifiedCalendarEvent,
} from "@/features/calendar/types/calendar"
import { InterviewDetailModal } from "@/features/interviews/components/InterviewDetailModal"
import {
  AlertTriangle,
  BellPlus,
  BookPlus,
  Calendar as CalendarIcon,
  Clock,
  Users,
} from "lucide-react"

export function CalendarPlannerPage() {
  const {
    events,
    agenda,
    trackedApplications,
    checklists,
    isLoading,
    isSaving,
    error,
    createStudySession,
    updateStudySession,
    deleteStudySession,
    createReminder,
    updateReminder,
    deleteReminder,
    updateInterview,
    toggleInterviewChecklist,
    refresh,
  } = useCalendarWorkspace()

  const [selectedDateKey, setSelectedDateKey] = React.useState<string>(
    () => agenda.todayKey
  )

  const [studyModalOpen, setStudyModalOpen] = React.useState(false)
  const [editingStudySession, setEditingStudySession] =
    React.useState<StudySessionRecord | null>(null)

  const [reminderModalOpen, setReminderModalOpen] = React.useState(false)
  const [editingReminder, setEditingReminder] =
    React.useState<CalendarReminderRecord | null>(null)

  const [selectedInterviewAppId, setSelectedInterviewAppId] = React.useState<
    string | null
  >(null)

  const selectedInterviewApp = React.useMemo(
    () =>
      selectedInterviewAppId
        ? trackedApplications.find(
            (t) => t.application.id === selectedInterviewAppId
          ) ?? null
        : null,
    [selectedInterviewAppId, trackedApplications]
  )

  const selectedInterviewChecklistKeys = React.useMemo(() => {
    if (!selectedInterviewApp) return []
    return (
      checklists.find(
        (c) => c.applicationId === selectedInterviewApp.application.id
      )?.completedKeys ?? []
    )
  }, [checklists, selectedInterviewApp])

  const handleSelectEvent = (ev: UnifiedCalendarEvent) => {
    if (ev.sourceType === "interview" && ev.applicationId) {
      setSelectedInterviewAppId(ev.applicationId)
      return
    }
    if (ev.sourceType === "study_session" && ev.studySession) {
      setEditingStudySession(ev.studySession)
      setStudyModalOpen(true)
      return
    }
    if (ev.sourceType === "reminder" && ev.reminder) {
      setEditingReminder(ev.reminder)
      setReminderModalOpen(true)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Calendar</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <CalendarIcon className="h-3.5 w-3.5" />
            Unified Calendar &amp; Study Planner
          </div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            Schedule &amp; Study Planner
          </h1>
          <p className="text-muted-foreground mt-1">
            All interviews, planned study sessions, mock tests, job deadlines, and
            personal reminders synchronized in one view.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingStudySession(null)
              setStudyModalOpen(true)
            }}
          >
            <BookPlus className="h-4 w-4" />
            Plan Study Session
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingReminder(null)
              setReminderModalOpen(true)
            }}
          >
            <BellPlus className="h-4 w-4" />
            Add Reminder
          </Button>
          <Link href="/interviews">
            <Button type="button" variant="ghost" size="sm">
              <Users className="h-4 w-4" />
              Interview Hub
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Today's Events"
          value={String(agenda.todayEvents.length)}
          detail={`${agenda.todaysStudySessions.length} study session(s)`}
          icon={<CalendarIcon className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Next 7 Days"
          value={String(agenda.next7DaysEvents.length)}
          detail={
            agenda.nextUpcomingEvent
              ? `Next: ${agenda.nextUpcomingEvent.title}`
              : "No upcoming items"
          }
          icon={<Clock className="h-4 w-4 text-info" />}
        />
        <StatCard
          label="Upcoming Interviews"
          value={String(agenda.upcomingInterviews.length)}
          detail="Synced from Application Tracker"
          icon={<Users className="h-4 w-4 text-success" />}
        />
        <StatCard
          label="Overdue Incomplete"
          value={String(agenda.overdueEvents.length)}
          detail={
            agenda.overdueEvents.length > 0
              ? "Study sessions & reminders past due"
              : "All caught up"
          }
          icon={<AlertTriangle className="h-4 w-4 text-warning" />}
        />
      </div>

      {/* Main Split: Unified Calendar + Upcoming Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <UnifiedCalendarGrid
            events={events}
            todayKey={agenda.todayKey}
            selectedDateKey={selectedDateKey}
            onSelectDateKey={setSelectedDateKey}
            onSelectEvent={handleSelectEvent}
          />
        </div>

        <div>
          <UpcomingAgendaPanel
            agenda={agenda}
            onSelectEvent={handleSelectEvent}
            onQuickCompleteStudy={(id) =>
              void updateStudySession(id, { status: "Completed" })
            }
            onQuickToggleReminder={(id, completed) =>
              void updateReminder(id, { completed })
            }
          />
        </div>
      </div>

      {/* Modals */}
      <StudySessionModal
        isOpen={studyModalOpen}
        initialDate={selectedDateKey}
        editingSession={editingStudySession}
        isSaving={isSaving}
        onClose={() => {
          setStudyModalOpen(false)
          setEditingStudySession(null)
        }}
        onCreate={createStudySession}
        onUpdate={updateStudySession}
        onDelete={deleteStudySession}
      />

      <ReminderModal
        isOpen={reminderModalOpen}
        initialDate={selectedDateKey}
        editingReminder={editingReminder}
        isSaving={isSaving}
        onClose={() => {
          setReminderModalOpen(false)
          setEditingReminder(null)
        }}
        onCreate={createReminder}
        onUpdate={updateReminder}
        onDelete={deleteReminder}
      />

      {/* Shared Interview Detail Modal */}
      {selectedInterviewApp && (
        <InterviewDetailModal
          key={`${selectedInterviewApp.application.id}-${selectedInterviewApp.application.lastUpdatedAt}`}
          item={selectedInterviewApp}
          completedChecklistKeys={selectedInterviewChecklistKeys}
          isSaving={isSaving}
          onClose={() => setSelectedInterviewAppId(null)}
          onSaveInterview={updateInterview}
          onToggleChecklistItem={(appId, key) =>
            void toggleInterviewChecklist(appId, key)
          }
        />
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string
  detail: string
  icon: React.ReactNode
}) {
  return (
    <Card className="border-border/80 bg-card/75 shadow-sm">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          {icon}
        </div>
        <p className="text-2xl font-bold font-heading text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground truncate">{detail}</p>
      </CardContent>
    </Card>
  )
}
