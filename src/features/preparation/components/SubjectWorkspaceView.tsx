"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import type { PreparationTopicStatus } from "@/features/analytics/types/analytics"
import { TopicDetailModal } from "@/features/preparation/components/TopicDetailModal"
import type { PreparationTopic } from "@/features/preparation/data/preparationSyllabus"
import { usePreparationHub } from "@/features/preparation/hooks/usePreparationHub"
import { findProgressRecordForTopic } from "@/features/preparation/utils/preparationCalculations"
import { cn } from "@/lib/utils"
import { formatCalendarDate } from "@/shared/utils/formatters"
import {
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Search,
  StickyNote,
} from "lucide-react"

interface SubjectWorkspaceViewProps {
  subjectId: string
}

type StatusFilter = "all" | PreparationTopicStatus | "revision"
type SortOption = "name" | "progress"

export function SubjectWorkspaceView({ subjectId }: SubjectWorkspaceViewProps) {
  const {
    subjects,
    topics,
    records,
    subjectSummaries,
    isLoading,
    isSaving,
    error,
    saveTopicProgress,
    toggleRevision,
    quickSetStatus,
    toggleTopicBookmark,
  } = usePreparationHub()

  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all")
  const [sortBy, setSortBy] = React.useState<SortOption>("name")
  const [selectedTopicId, setSelectedTopicId] = React.useState<string | null>(null)

  const subject = React.useMemo(
    () => subjects.find((s) => s.id === subjectId) ?? null,
    [subjects, subjectId]
  )

  const subjectTopics = React.useMemo(
    () => topics.filter((t) => t.subjectId === subjectId),
    [topics, subjectId]
  )

  const summary = subjectSummaries.get(subjectId)

  const filteredTopics = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const list = subjectTopics.filter((topic) => {
      const rec = findProgressRecordForTopic(topic, records)
      const currentStatus: PreparationTopicStatus = rec?.status ?? "not_started"

      if (statusFilter === "revision") {
        if (!rec?.markedForRevision) return false
      } else if (statusFilter !== "all" && currentStatus !== statusFilter) {
        return false
      }

      if (query) {
        const matches =
          topic.name.toLowerCase().includes(query) ||
          topic.summary.toLowerCase().includes(query) ||
          topic.importantConcepts.some((c) => c.toLowerCase().includes(query))
        if (!matches) return false
      }

      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === "progress") {
        const aPct = findProgressRecordForTopic(a, records)?.progressPercent ?? 0
        const bPct = findProgressRecordForTopic(b, records)?.progressPercent ?? 0
        if (bPct !== aPct) return bPct - aPct
      }
      return a.name.localeCompare(b.name)
    })
  }, [subjectTopics, records, statusFilter, searchQuery, sortBy])

  const selectedTopic = React.useMemo(
    () =>
      selectedTopicId
        ? subjectTopics.find((t) => t.id === selectedTopicId) ?? null
        : null,
    [selectedTopicId, subjectTopics]
  )

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !subject) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold font-heading">
          {error ? "Could not load subject" : "Subject not found"}
        </h1>
        <p className="text-muted-foreground">
          {error || "This preparation subject could not be found."}
        </p>
        <Link href="/preparation">
          <Button type="button">
            <ArrowLeft className="h-4 w-4" />
            Back to Preparation Hub
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/preparation">
          <Button type="button" variant="ghost" size="sm" className="-ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Preparation Hub
          </Button>
        </Link>

        {subject.primaryRoute && (
          <Link href={subject.primaryRoute}>
            <Button type="button" variant="outline" size="sm">
              Practice Module
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </div>

      {/* Subject Hero Card */}
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{subject.type}</Badge>
                <Badge variant="outline">
                  {summary?.completedCount ?? 0}/{summary?.totalTopics ?? 0} completed
                </Badge>
                {(summary?.revisionCount ?? 0) > 0 && (
                  <Badge
                    variant="outline"
                    className="border-warning/40 bg-warning/10 text-warning"
                  >
                    {summary?.revisionCount} marked for revision
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-heading flex items-center gap-2.5 pt-1">
                <BookOpen className="h-7 w-7 text-primary shrink-0" />
                {subject.name}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                {subject.description}
              </p>
            </div>

            <div className="min-w-[140px] md:text-right">
              <p className="text-xs font-medium text-muted-foreground">
                Subject Completion
              </p>
              <p className="text-3xl font-bold font-heading text-primary">
                {summary?.completionPercentage ?? 0}%
              </p>
            </div>
          </div>

          <Progress
            value={summary?.completionPercentage ?? 0}
            className="h-2.5 bg-secondary [&>div]:bg-primary"
          />
        </CardContent>
      </Card>

      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search topics or concepts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter topics by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="all">All Topics</option>
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="revision">Needs Revision</option>
          </select>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <select
              aria-label="Sort topics"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="name">Sort: Name</option>
              <option value="progress">Sort: Progress</option>
            </select>
          </div>
        </div>
      </div>

      {/* Topic List */}
      {filteredTopics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic: PreparationTopic) => {
            const rec = findProgressRecordForTopic(topic, records)
            const status = rec?.status ?? "not_started"
            const pct = rec?.progressPercent ?? 0
            const markedRev = Boolean(rec?.markedForRevision)

            return (
              <Card
                key={topic.id}
                className="border-border/80 bg-card/80 hover:border-primary/40 transition-all flex flex-col"
              >
                <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTopicId(topic.id)}
                        className="text-left font-heading text-lg font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
                      >
                        {topic.name}
                      </button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          markedRev
                            ? `Unmark ${topic.name} for revision`
                            : `Mark ${topic.name} for revision`
                        }
                        onClick={() => void toggleRevision(topic, subject)}
                        className={cn(
                          "h-8 w-8 shrink-0",
                          markedRev
                            ? "text-warning bg-warning/10 hover:bg-warning/20"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {markedRev ? (
                          <BookmarkCheck className="h-4 w-4" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    <p className="text-sm text-muted-foreground">{topic.summary}</p>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <StatusBadge status={status} />
                      {markedRev && (
                        <Badge
                          variant="outline"
                          className="border-warning/40 bg-warning/10 text-warning text-[11px]"
                        >
                          Revision
                        </Badge>
                      )}
                      {rec?.notes && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <StickyNote className="h-3 w-3 text-primary" />
                          Has notes
                        </span>
                      )}
                      {rec?.lastStudiedAt && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          Studied {formatCalendarDate(rec.lastStudiedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-border/60">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold text-foreground">{pct}%</span>
                      </div>
                      <Progress
                        value={pct}
                        className="h-1.5 bg-secondary [&>div]:bg-primary"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        aria-label={`Set status for ${topic.name}`}
                        value={status}
                        onChange={(e) =>
                          void quickSetStatus(
                            topic,
                            subject,
                            e.target.value as PreparationTopicStatus
                          )
                        }
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium text-foreground"
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTopicId(topic.id)}
                      >
                        Open Notes & Study
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-3">
            <Search className="h-8 w-8 text-muted-foreground/50 mx-auto" />
            <p className="font-medium text-foreground">No matching topics</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("")
                setStatusFilter("all")
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {selectedTopic && (
        <TopicDetailModal
          key={`${selectedTopic.id}-${
            findProgressRecordForTopic(selectedTopic, records)?.updatedAt ?? "new"
          }`}
          topic={selectedTopic}
          subject={subject}
          record={findProgressRecordForTopic(selectedTopic, records)}
          isSaving={isSaving}
          onClose={() => setSelectedTopicId(null)}
          onSave={saveTopicProgress}
          onToggleBookmark={(next) =>
            toggleTopicBookmark(selectedTopic, subject, next)
          }
        />
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: PreparationTopicStatus }) {
  if (status === "completed") {
    return (
      <Badge
        variant="outline"
        className="border-success/30 bg-success/10 text-success gap-1 text-[11px]"
      >
        <CheckCircle2 className="h-3 w-3" />
        Completed
      </Badge>
    )
  }
  if (status === "in_progress") {
    return (
      <Badge
        variant="outline"
        className="border-primary/30 bg-primary/10 text-primary gap-1 text-[11px]"
      >
        <Clock className="h-3 w-3" />
        In Progress
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="gap-1 text-[11px] text-muted-foreground">
      <Circle className="h-3 w-3" />
      Not Started
    </Badge>
  )
}
