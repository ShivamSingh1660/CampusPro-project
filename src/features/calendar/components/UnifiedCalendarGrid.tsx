"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  CalendarEventType,
  CalendarViewMode,
  UnifiedCalendarEvent,
} from "@/features/calendar/types/calendar"
import {
  formatShortDateFromKey,
  parseLocalDateKey,
  toLocalDateKey,
} from "@/features/calendar/utils/dateUtils"
import { cn } from "@/lib/utils"
import {
  Bell,
  BookOpen,
  Briefcase,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  Video,
} from "lucide-react"

interface UnifiedCalendarGridProps {
  events: UnifiedCalendarEvent[]
  todayKey: string
  selectedDateKey: string
  onSelectDateKey: (dateKey: string) => void
  onSelectEvent: (event: UnifiedCalendarEvent) => void
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export const EVENT_TYPE_META: Record<
  CalendarEventType,
  {
    label: string
    pillClass: string
    dotClass: string
    icon: React.ComponentType<{ className?: string }>
  }
> = {
  interview: {
    label: "Interviews",
    pillClass: "border-primary/40 bg-primary/15 text-primary",
    dotClass: "bg-primary",
    icon: Video,
  },
  study_session: {
    label: "Study Sessions",
    pillClass: "border-info/40 bg-info/15 text-info",
    dotClass: "bg-info",
    icon: BookOpen,
  },
  mock_test: {
    label: "Mock Tests",
    pillClass: "border-success/40 bg-success/15 text-success",
    dotClass: "bg-success",
    icon: ClipboardCheck,
  },
  application_deadline: {
    label: "Job Deadlines",
    pillClass: "border-warning/40 bg-warning/15 text-warning",
    dotClass: "bg-warning",
    icon: Briefcase,
  },
  application_submitted: {
    label: "Applications",
    pillClass: "border-border bg-secondary text-foreground",
    dotClass: "bg-foreground/60",
    icon: FileText,
  },
  reminder: {
    label: "Reminders",
    pillClass: "border-error/40 bg-error/10 text-error",
    dotClass: "bg-error",
    icon: Bell,
  },
}

export function UnifiedCalendarGrid({
  events,
  todayKey,
  selectedDateKey,
  onSelectDateKey,
  onSelectEvent,
}: UnifiedCalendarGridProps) {
  const [mode, setMode] = React.useState<CalendarViewMode>("month")
  const [cursorDate, setCursorDate] = React.useState<Date>(() =>
    parseLocalDateKey(todayKey)
  )
  const [hiddenTypes, setHiddenTypes] = React.useState<Set<CalendarEventType>>(
    () => new Set()
  )

  const presentEventTypes = React.useMemo(() => {
    const counts = new Map<CalendarEventType, number>()
    for (const ev of events) {
      counts.set(ev.sourceType, (counts.get(ev.sourceType) ?? 0) + 1)
    }
    return (Object.keys(EVENT_TYPE_META) as CalendarEventType[])
      .filter((t) => (counts.get(t) ?? 0) > 0)
      .map((t) => ({ type: t, count: counts.get(t) ?? 0 }))
  }, [events])

  const visibleEvents = React.useMemo(
    () => events.filter((ev) => !hiddenTypes.has(ev.sourceType)),
    [events, hiddenTypes]
  )

  const eventsByDateKey = React.useMemo(() => {
    const map = new Map<string, UnifiedCalendarEvent[]>()
    for (const ev of visibleEvents) {
      const list = map.get(ev.dateKey) ?? []
      list.push(ev)
      map.set(ev.dateKey, list)
    }
    return map
  }, [visibleEvents])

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
    const first = new Date(year, month, 1)
    const offset = first.getDay()
    const start = new Date(year, month, 1 - offset)

    return Array.from({ length: 42 }).map((_, idx) => {
      const d = new Date(start)
      d.setDate(start.getDate() + idx)
      return { date: d, inCurrentMonth: d.getMonth() === month }
    })
  }, [cursorDate, mode])

  const periodLabel = React.useMemo(() => {
    if (mode === "month") {
      return cursorDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    }
    if (mode === "day") {
      return formatShortDateFromKey(selectedDateKey).full
    }
    if (mode === "agenda") {
      return `All Scheduled Events (${visibleEvents.length})`
    }
    const first = calendarDays[0]?.date
    const last = calendarDays[calendarDays.length - 1]?.date
    if (!first || !last) return ""
    return `${first.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    })} – ${last.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`
  }, [calendarDays, cursorDate, mode, selectedDateKey, visibleEvents.length])

  const navigate = (direction: -1 | 1) => {
    if (mode === "day") {
      const parsed = parseLocalDateKey(selectedDateKey)
      parsed.setDate(parsed.getDate() + direction)
      const nextKey = toLocalDateKey(parsed)
      onSelectDateKey(nextKey)
      setCursorDate(parsed)
      return
    }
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

  const jumpToday = () => {
    const todayDate = parseLocalDateKey(todayKey)
    setCursorDate(todayDate)
    onSelectDateKey(todayKey)
  }

  const toggleTypeFilter = (type: CalendarEventType) => {
    setHiddenTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) {
        next.delete(type)
      } else {
        next.add(type)
      }
      return next
    })
  }

  const selectedDayEvents = eventsByDateKey.get(selectedDateKey) ?? []

  return (
    <Card className="border-border/80 bg-card/85">
      <CardHeader className="pb-4 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-heading">{periodLabel}</CardTitle>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Switcher */}
            <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5">
              {(["month", "week", "day", "agenda"] as CalendarViewMode[]).map(
                (v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setMode(v)}
                    className={cn(
                      "px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer",
                      mode === v
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {v}
                  </button>
                )
              )}
            </div>

            {mode !== "agenda" && (
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous period"
                  onClick={() => navigate(-1)}
                  className="h-8 w-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={jumpToday}
                  className="h-8 px-2.5 text-xs"
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next period"
                  onClick={() => navigate(1)}
                  className="h-8 w-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Event Type Filters (only source types that actually exist) */}
        {presentEventTypes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {presentEventTypes.map(({ type, count }) => {
              const meta = EVENT_TYPE_META[type]
              const isHidden = hiddenTypes.has(type)
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleTypeFilter(type)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity cursor-pointer",
                    meta.pillClass,
                    isHidden && "opacity-40 line-through"
                  )}
                >
                  <span className={cn("h-2 w-2 rounded-full", meta.dotClass)} />
                  <span>
                    {meta.label} ({count})
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {(mode === "month" || mode === "week") && (
          <>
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

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map(({ date, inCurrentMonth }) => {
                const key = toLocalDateKey(date)
                const dayEvents = eventsByDateKey.get(key) ?? []
                const isToday = key === todayKey
                const isSelected = key === selectedDateKey

                return (
                  <div
                    key={key}
                    onClick={() => {
                      onSelectDateKey(key)
                      setCursorDate(date)
                    }}
                    className={cn(
                      "rounded-lg border p-1.5 flex flex-col gap-1 min-w-0 cursor-pointer transition-colors",
                      mode === "week"
                        ? "min-h-[140px]"
                        : "min-h-[82px] sm:min-h-[96px]",
                      isSelected
                        ? "border-primary bg-primary/10 ring-1 ring-primary/40"
                        : isToday
                        ? "border-primary/60 bg-primary/5"
                        : inCurrentMonth
                        ? "border-border/70 bg-background/60 hover:border-primary/35"
                        : "border-border/40 bg-secondary/20 opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          isToday ? "text-primary" : "text-foreground"
                        )}
                      >
                        {date.getDate()}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] text-muted-foreground">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 overflow-hidden">
                      {dayEvents.slice(0, mode === "week" ? 5 : 2).map((ev) => {
                        const meta = EVENT_TYPE_META[ev.sourceType]
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectEvent(ev)
                            }}
                            className={cn(
                              "w-full text-left rounded border px-1.5 py-0.5 text-[10px] font-medium truncate transition-opacity hover:opacity-85 cursor-pointer",
                              meta.pillClass,
                              ev.isCompleted && "opacity-65 line-through"
                            )}
                            title={`${ev.timeLabel}: ${ev.title}`}
                          >
                            {ev.title}
                          </button>
                        )
                      })}
                      {dayEvents.length > (mode === "week" ? 5 : 2) && (
                        <p className="text-[10px] text-primary font-medium px-1">
                          +{dayEvents.length - (mode === "week" ? 5 : 2)} more
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Selected Day Details Strip */}
            <div className="rounded-xl border border-border/80 bg-secondary/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Selected Date: {formatShortDateFromKey(selectedDateKey).full}
                </p>
                <Badge variant="secondary" className="text-[11px]">
                  {selectedDayEvents.length} event(s)
                </Badge>
              </div>
              {selectedDayEvents.length > 0 ? (
                <div className="space-y-2">
                  {selectedDayEvents.map((ev) => (
                    <CalendarEventRow
                      key={ev.id}
                      event={ev}
                      onSelectEvent={onSelectEvent}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No events scheduled on this date. Use the buttons above to add a study
                  session or personal reminder.
                </p>
              )}
            </div>
          </>
        )}

        {mode === "day" && (
          <div className="space-y-2.5">
            {selectedDayEvents.length > 0 ? (
              selectedDayEvents.map((ev) => (
                <CalendarEventRow
                  key={ev.id}
                  event={ev}
                  onSelectEvent={onSelectEvent}
                />
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                Nothing scheduled for {formatShortDateFromKey(selectedDateKey).full}.
              </div>
            )}
          </div>
        )}

        {mode === "agenda" && (
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {visibleEvents.length > 0 ? (
              visibleEvents.map((ev) => (
                <CalendarEventRow
                  key={ev.id}
                  event={ev}
                  showDate
                  onSelectEvent={onSelectEvent}
                />
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No calendar events match the selected filters.
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function CalendarEventRow({
  event,
  showDate = false,
  onSelectEvent,
}: {
  event: UnifiedCalendarEvent
  showDate?: boolean
  onSelectEvent: (event: UnifiedCalendarEvent) => void
}) {
  const meta = EVENT_TYPE_META[event.sourceType]
  const Icon = meta.icon
  const isNavLinkOnly =
    event.sourceType === "mock_test" ||
    event.sourceType === "application_deadline" ||
    event.sourceType === "application_submitted"

  const inner = (
    <div className="rounded-xl border border-border/80 bg-background/75 p-3 hover:border-primary/40 transition-colors flex items-start justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <div
          className={cn(
            "p-2 rounded-lg border shrink-0 mt-0.5",
            meta.pillClass
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p
            className={cn(
              "text-sm font-semibold text-foreground truncate",
              event.isCompleted && "line-through text-muted-foreground"
            )}
          >
            {event.title}
          </p>
          <p className="text-xs text-muted-foreground truncate">{event.subtitle}</p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground pt-0.5">
            {showDate && (
              <span>{formatShortDateFromKey(event.dateKey).full}</span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {event.timeLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Badge
          variant={
            event.isOverdue
              ? "destructive"
              : event.isCompleted
              ? "success"
              : "secondary"
          }
          className="text-[10px]"
        >
          {event.statusLabel}
        </Badge>
        {isNavLinkOnly && (
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </div>
    </div>
  )

  if (isNavLinkOnly && event.href) {
    return (
      <Link href={event.href} className="block">
        {inner}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onSelectEvent(event)}
      className="w-full text-left block cursor-pointer"
    >
      {inner}
    </button>
  )
}
