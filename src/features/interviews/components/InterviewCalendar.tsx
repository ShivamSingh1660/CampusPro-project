"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { TrackedApplication } from "@/features/applications/services/applicationTrackerService"
import type { ScheduledInterview } from "@/features/interviews/types/interview"
import { cn } from "@/lib/utils"
import {
  AlertCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Video,
} from "lucide-react"

interface InterviewCalendarProps {
  scheduled: ScheduledInterview[]
  upcoming: ScheduledInterview[]
  completed: ScheduledInterview[]
  awaitingSchedule: TrackedApplication[]
  onSelectInterview: (applicationId: string) => void
}

type CalendarMode = "month" | "week"

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  })
}

function formatFullDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function InterviewCalendar({
  scheduled,
  upcoming,
  completed,
  awaitingSchedule,
  onSelectInterview,
}: InterviewCalendarProps) {
  const [mode, setMode] = React.useState<CalendarMode>("month")
  const [cursorDate, setCursorDate] = React.useState<Date>(() => new Date())

  const todayKey = React.useMemo(() => toLocalDateKey(new Date()), [])

  const interviewsByDateKey = React.useMemo(() => {
    const map = new Map<string, ScheduledInterview[]>()
    for (const item of scheduled) {
      const key = toLocalDateKey(new Date(item.timestamp))
      const existing = map.get(key)
      if (existing) {
        existing.push(item)
      } else {
        map.set(key, [item])
      }
    }
    return map
  }, [scheduled])

  const calendarDays = React.useMemo(() => {
    if (mode === "week") {
      const start = new Date(cursorDate)
      start.setHours(0, 0, 0, 0)
      start.setDate(start.getDate() - start.getDay())
      return Array.from({ length: 7 }).map((_, idx) => {
        const d = new Date(start)
        d.setDate(start.getDate() + idx)
        return { date: d, inCurrentMonth: true }
      })
    }

    const year = cursorDate.getFullYear()
    const month = cursorDate.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const startOffset = firstOfMonth.getDay()
    const gridStart = new Date(year, month, 1 - startOffset)

    return Array.from({ length: 42 }).map((_, idx) => {
      const d = new Date(gridStart)
      d.setDate(gridStart.getDate() + idx)
      return {
        date: d,
        inCurrentMonth: d.getMonth() === month,
      }
    })
  }, [cursorDate, mode])

  const periodLabel = React.useMemo(() => {
    if (mode === "month") {
      return cursorDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    }
    const start = calendarDays[0]?.date
    const end = calendarDays[calendarDays.length - 1]?.date
    if (!start || !end) return ""
    return `${start.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    })} – ${end.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`
  }, [calendarDays, cursorDate, mode])

  const navigate = (direction: -1 | 1) => {
    setCursorDate((prev) => {
      const next = new Date(prev)
      if (mode === "month") {
        next.setMonth(prev.getMonth() + direction)
      } else {
        next.setDate(prev.getDate() + direction * 7)
      }
      return next
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Calendar Grid */}
      <Card className="lg:col-span-2 border-border/80 bg-card/80">
        <CardHeader className="pb-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Interview Calendar
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setMode("month")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer",
                    mode === "month"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Month
                </button>
                <button
                  type="button"
                  onClick={() => setMode("week")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer",
                    mode === "week"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Week
                </button>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={mode === "month" ? "Previous month" : "Previous week"}
                  onClick={() => navigate(-1)}
                  className="h-8 w-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCursorDate(new Date())}
                  className="h-8 px-2.5 text-xs"
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={mode === "month" ? "Next month" : "Next week"}
                  onClick={() => navigate(1)}
                  className="h-8 w-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <p className="text-sm font-semibold text-foreground">{periodLabel}</p>
        </CardHeader>

        <CardContent>
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAY_LABELS.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map(({ date, inCurrentMonth }) => {
              const key = toLocalDateKey(date)
              const dayInterviews = interviewsByDateKey.get(key) ?? []
              const isToday = key === todayKey

              return (
                <div
                  key={key}
                  className={cn(
                    "rounded-lg border p-1.5 flex flex-col gap-1 min-w-0",
                    mode === "week" ? "min-h-[120px]" : "min-h-[76px] sm:min-h-[90px]",
                    isToday
                      ? "border-primary bg-primary/5"
                      : inCurrentMonth
                      ? "border-border/70 bg-background/60"
                      : "border-border/40 bg-secondary/20 opacity-60"
                  )}
                >
                  <span
                    className={cn(
                      "text-[11px] font-semibold self-end px-1 rounded",
                      isToday
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {date.getDate()}
                  </span>

                  <div className="space-y-1 overflow-hidden">
                    {dayInterviews.map((interview) => (
                      <button
                        key={interview.application.id}
                        type="button"
                        onClick={() => onSelectInterview(interview.application.id)}
                        title={`${interview.companyName} — ${interview.jobTitle} (${formatTime(
                          interview.timestamp
                        )})`}
                        className={cn(
                          "w-full text-left rounded px-1.5 py-0.5 text-[10px] font-medium truncate transition-colors cursor-pointer",
                          interview.isUpcoming
                            ? "bg-primary/15 text-primary hover:bg-primary/25"
                            : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                        )}
                      >
                        {formatTime(interview.timestamp)} {interview.companyName}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming & Previous Interview Lists */}
      <div className="space-y-6">
        {awaitingSchedule.length > 0 && (
          <Card className="border-warning/30 bg-warning/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-warning">
                <AlertCircle className="h-4 w-4" />
                Needs Date & Time ({awaitingSchedule.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {awaitingSchedule.map((item) => (
                <button
                  key={item.application.id}
                  type="button"
                  onClick={() => onSelectInterview(item.application.id)}
                  className="w-full text-left rounded-lg border border-warning/30 bg-background/80 p-3 hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.job?.title ?? "Opportunity"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.job?.companyName ?? "Company"} • Click to set date & time
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="border-border/80 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Video className="h-4 w-4 text-primary" />
                Upcoming Interviews
              </span>
              <Badge variant="secondary">{upcoming.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {upcoming.length > 0 ? (
              upcoming.map((interview) => (
                <button
                  key={interview.application.id}
                  type="button"
                  onClick={() => onSelectInterview(interview.application.id)}
                  className="w-full text-left rounded-xl border border-border/70 bg-background/70 p-3 hover:border-primary/40 transition-all space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {interview.companyName}
                    </p>
                    {interview.interviewType && (
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {interview.interviewType}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {interview.jobTitle} • {interview.round}
                  </p>
                  <p className="text-xs text-primary font-medium flex items-center gap-1 pt-0.5">
                    <Clock className="h-3 w-3" />
                    {formatFullDateTime(interview.timestamp)}
                  </p>
                </button>
              ))
            ) : (
              <p className="text-xs text-muted-foreground py-3">
                No upcoming interviews scheduled. Move an application to{" "}
                <strong>Interview</strong> and set a date/time in Applications Tracker.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between gap-2">
              <span>Previous Interviews</span>
              <Badge variant="outline">{completed.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {completed.length > 0 ? (
              completed.map((interview) => (
                <button
                  key={interview.application.id}
                  type="button"
                  onClick={() => onSelectInterview(interview.application.id)}
                  className="w-full text-left rounded-xl border border-border/60 bg-secondary/25 p-3 hover:border-primary/40 transition-all space-y-1 cursor-pointer"
                >
                  <p className="text-sm font-semibold text-foreground truncate">
                    {interview.companyName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {interview.jobTitle} • {interview.round}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatFullDateTime(interview.timestamp)}
                  </p>
                </button>
              ))
            ) : (
              <p className="text-xs text-muted-foreground py-2">
                No past interviews recorded yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
