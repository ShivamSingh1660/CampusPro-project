"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarEventRow } from "@/features/calendar/components/UnifiedCalendarGrid"
import type {
  CalendarAgendaBuckets,
  UnifiedCalendarEvent,
} from "@/features/calendar/types/calendar"
import { AlertTriangle, BellRing, CheckCircle2, Clock } from "lucide-react"

interface UpcomingAgendaPanelProps {
  agenda: CalendarAgendaBuckets
  onSelectEvent: (event: UnifiedCalendarEvent) => void
  onQuickCompleteStudy: (sessionId: string) => void
  onQuickToggleReminder: (reminderId: string, nextCompleted: boolean) => void
}

export function UpcomingAgendaPanel({
  agenda,
  onSelectEvent,
  onQuickCompleteStudy,
  onQuickToggleReminder,
}: UpcomingAgendaPanelProps) {
  const inAppAlertsCount =
    agenda.overdueEvents.length +
    agenda.todayEvents.filter((e) => !e.isCompleted).length

  return (
    <div className="space-y-5">
      {/* In-App Reminders & Alerts Foundation */}
      <Card className="border-primary/25 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
            <BellRing className="h-4 w-4 text-primary" />
            In-App Agenda Alerts ({inAppAlertsCount})
          </CardTitle>
          <CardDescription className="text-xs">
            Derived locally from due items today and overdue incomplete tasks (browser
            push &amp; email notifications are not active).
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Overdue Incomplete Study Sessions & Reminders */}
      {agenda.overdueEvents.length > 0 && (
        <Card className="border-error/30 bg-error/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base text-error flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Overdue Incomplete ({agenda.overdueEvents.length})
              </CardTitle>
              <Badge variant="destructive">Needs Action</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {agenda.overdueEvents.map((ev) => (
              <div key={ev.id} className="space-y-1.5">
                <CalendarEventRow
                  event={ev}
                  showDate
                  onSelectEvent={onSelectEvent}
                />
                <div className="flex justify-end gap-2">
                  {ev.sourceType === "study_session" && ev.studySession && (
                    <button
                      type="button"
                      onClick={() => onQuickCompleteStudy(ev.sourceId)}
                      className="text-[11px] font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Mark Session Completed
                    </button>
                  )}
                  {ev.sourceType === "reminder" && ev.reminder && (
                    <button
                      type="button"
                      onClick={() =>
                        onQuickToggleReminder(ev.sourceId, !ev.reminder?.completed)
                      }
                      className="text-[11px] font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Mark Reminder Done
                    </button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Today */}
      <AgendaBucketCard
        title="Today's Schedule"
        events={agenda.todayEvents}
        emptyMessage="No events scheduled for today."
        onSelectEvent={onSelectEvent}
      />

      {/* Tomorrow */}
      <AgendaBucketCard
        title="Tomorrow"
        events={agenda.tomorrowEvents}
        emptyMessage="No events scheduled for tomorrow."
        onSelectEvent={onSelectEvent}
      />

      {/* Next 7 Days */}
      <AgendaBucketCard
        title="Next 7 Days"
        events={agenda.next7DaysEvents}
        showDate
        emptyMessage="No events across the upcoming 7 days."
        onSelectEvent={onSelectEvent}
      />
    </div>
  )
}

function AgendaBucketCard({
  title,
  events,
  showDate = false,
  emptyMessage,
  onSelectEvent,
}: {
  title: string
  events: UnifiedCalendarEvent[]
  showDate?: boolean
  emptyMessage: string
  onSelectEvent: (event: UnifiedCalendarEvent) => void
}) {
  return (
    <Card className="border-border/80 bg-card/85">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            {title}
          </CardTitle>
          <Badge variant="secondary">{events.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {events.length > 0 ? (
          events.map((ev) => (
            <CalendarEventRow
              key={ev.id}
              event={ev}
              showDate={showDate}
              onSelectEvent={onSelectEvent}
            />
          ))
        ) : (
          <p className="text-xs text-muted-foreground py-2">{emptyMessage}</p>
        )}
      </CardContent>
    </Card>
  )
}
