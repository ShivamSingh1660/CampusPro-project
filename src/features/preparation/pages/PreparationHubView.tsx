"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { TopicDetailModal } from "@/features/preparation/components/TopicDetailModal"
import type {
  PreparationSubject,
  PreparationTopic,
  SubjectCategoryType,
} from "@/features/preparation/data/preparationSyllabus"
import { usePreparationHub } from "@/features/preparation/hooks/usePreparationHub"
import { findProgressRecordForTopic } from "@/features/preparation/utils/preparationCalculations"
import { cn } from "@/lib/utils"
import { formatRelativeDate } from "@/shared/utils/formatters"
import {
  ArrowRight,
  Blocks,
  BookOpen,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  FileCode2,
  MonitorPlay,
  Network,
  Search,
  Sparkles,
  Users,
} from "lucide-react"

const FILTERS: Array<"All" | SubjectCategoryType | "Revision"> = [
  "All",
  "Technical",
  "Aptitude",
  "Soft Skills",
  "Revision",
]

const SUBJECT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dsa: Code2,
  "prog-fundamentals": FileCode2,
  oop: Blocks,
  dbms: Database,
  os: Cpu,
  cn: Network,
  aptitude: Calculator,
  "tech-int": MonitorPlay,
  "hr-int": Users,
}

export function PreparationHubView() {
  const {
    userContext,
    subjects,
    topics,
    records,
    overallSummary,
    subjectSummaries,
    revisionList,
    recentActivity,
    recommendedForSkills,
    isLoading,
    isSaving,
    error,
    refresh,
    saveTopicProgress,
    toggleRevision,
  } = usePreparationHub()

  const [searchQuery, setSearchQuery] = React.useState("")
  const [activeFilter, setActiveFilter] = React.useState<
    "All" | SubjectCategoryType | "Revision"
  >("All")
  const [selectedTopic, setSelectedTopic] = React.useState<{
    topic: PreparationTopic
    subject: PreparationSubject
  } | null>(null)

  const subjectsById = React.useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  )

  const filteredSubjects = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return subjects.filter((subj) => {
      if (activeFilter === "Revision") {
        const sum = subjectSummaries.get(subj.id)
        if (!sum || sum.revisionCount === 0) return false
      } else if (activeFilter !== "All" && subj.type !== activeFilter) {
        return false
      }

      if (!query) return true
      const subjectTopics = topics.filter((t) => t.subjectId === subj.id)
      return (
        subj.name.toLowerCase().includes(query) ||
        subj.description.toLowerCase().includes(query) ||
        subjectTopics.some(
          (t) =>
            t.name.toLowerCase().includes(query) ||
            t.summary.toLowerCase().includes(query)
        )
      )
    })
  }, [subjects, topics, activeFilter, searchQuery, subjectSummaries])

  const matchingTopics = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query && activeFilter !== "Revision") return []

    return topics.filter((topic) => {
      const rec = findProgressRecordForTopic(topic, records)
      if (activeFilter === "Revision" && !rec?.markedForRevision) return false
      if (
        activeFilter !== "All" &&
        activeFilter !== "Revision" &&
        subjectsById.get(topic.subjectId)?.type !== activeFilter
      ) {
        return false
      }
      if (!query) return true
      return (
        topic.name.toLowerCase().includes(query) ||
        topic.summary.toLowerCase().includes(query)
      )
    })
  }, [topics, records, searchQuery, activeFilter, subjectsById])

  const openTopicModal = (topic: PreparationTopic) => {
    const subject = subjectsById.get(topic.subjectId)
    if (subject) {
      setSelectedTopic({ topic, subject })
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary shrink-0" />
            Preparation Hub
          </h1>
          <p className="text-muted-foreground mt-2 text-base sm:text-lg">
            Build the skills you need to crack your next opportunity.
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-5 shadow-sm w-full md:w-auto md:min-w-[280px]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground mb-0.5">
              Overall Progress ({overallSummary.completedCount}/
              {overallSummary.totalTopics} topics)
            </p>
            <p className="text-2xl font-bold font-heading text-foreground">
              {overallSummary.completionPercentage}%
            </p>
          </div>
          <Progress
            value={overallSummary.completionPercentage}
            className="h-3 flex-1 bg-secondary [&>div]:bg-primary"
          />
        </div>
      </div>

      {error ? (
        <Card className="border-error/30 bg-error/5">
          <CardContent className="p-8 text-center space-y-3">
            <p className="font-semibold text-error">Unable to load preparation progress</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" variant="outline" onClick={refresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-52 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8 min-w-0">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-card p-2.5 rounded-xl border border-border shadow-sm">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search subjects or topics..."
                  className="pl-9 bg-background border-transparent focus-visible:ring-1"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FILTERS.map((filter) => (
                  <Badge
                    key={filter}
                    role="button"
                    tabIndex={0}
                    variant={activeFilter === filter ? "default" : "secondary"}
                    className="cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs"
                    onClick={() => setActiveFilter(filter)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setActiveFilter(filter)
                      }
                    }}
                  >
                    {filter === "Revision"
                      ? `Needs Revision (${revisionList.length})`
                      : filter}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Matching Topics Quick List when searching or filtering Revision */}
            {matchingTopics.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold font-heading">
                  Matching Topics ({matchingTopics.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingTopics.map((topic) => {
                    const subj = subjectsById.get(topic.subjectId)
                    const rec = findProgressRecordForTopic(topic, records)
                    const pct = rec?.progressPercent ?? 0
                    return (
                      <div
                        key={topic.id}
                        className="rounded-xl border border-border bg-card/80 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">
                              {subj?.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => openTopicModal(topic)}
                              className="text-left font-semibold text-sm text-foreground hover:text-primary transition-colors cursor-pointer"
                            >
                              {topic.name}
                            </button>
                          </div>
                          {subj && (
                            <button
                              type="button"
                              aria-label="Toggle revision"
                              onClick={() => void toggleRevision(topic, subj)}
                              className={cn(
                                "p-1 rounded",
                                rec?.markedForRevision
                                  ? "text-warning"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              <BookmarkCheck className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <Progress
                            value={pct}
                            className="h-1.5 flex-1 bg-secondary [&>div]:bg-primary"
                          />
                          <span className="font-medium text-muted-foreground">
                            {pct}%
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openTopicModal(topic)}
                          className="w-full h-8 text-xs"
                        >
                          Open Topic
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Subjects Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold font-heading tracking-tight">
                  Placement Subjects
                </h2>
                <span className="text-sm text-muted-foreground">
                  {filteredSubjects.length} subjects
                </span>
              </div>

              {filteredSubjects.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredSubjects.map((subject) => {
                    const summary = subjectSummaries.get(subject.id)
                    const Icon = SUBJECT_ICONS[subject.id] ?? BookOpen
                    const completed = summary?.completedCount ?? 0
                    const total = summary?.totalTopics ?? 0
                    const pct = summary?.completionPercentage ?? 0

                    return (
                      <Card
                        key={subject.id}
                        className="flex flex-col border-border/70 hover:border-primary/50 transition-all hover:shadow-md group overflow-hidden bg-card/80 backdrop-blur-sm"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start mb-1">
                            <div className="p-2.5 rounded-xl bg-secondary/80 text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex items-center gap-1.5">
                              {(summary?.revisionCount ?? 0) > 0 && (
                                <Badge
                                  variant="outline"
                                  className="border-warning/40 bg-warning/10 text-warning text-[10px]"
                                >
                                  {summary?.revisionCount} rev
                                </Badge>
                              )}
                              <Badge variant="outline" className="font-normal text-xs">
                                {subject.type}
                              </Badge>
                            </div>
                          </div>
                          <CardTitle className="text-lg mt-2">{subject.name}</CardTitle>
                          <CardDescription className="line-clamp-2">
                            {subject.description}
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="mt-auto pt-0 pb-5 space-y-4">
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="text-muted-foreground font-medium">
                                {completed} / {total} topics completed
                              </span>
                              <span className="font-bold text-foreground">{pct}%</span>
                            </div>
                            <Progress
                              value={pct}
                              className="h-2 bg-secondary/60 [&>div]:bg-primary"
                            />
                          </div>

                          <Link href={`/preparation/${subject.id}`} className="block">
                            <Button
                              type="button"
                              variant="secondary"
                              className="w-full bg-secondary/60 hover:bg-primary hover:text-primary-foreground transition-colors"
                            >
                              Open Topics
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-12 bg-card rounded-xl border border-border border-dashed space-y-3">
                  <Search className="h-10 w-10 text-muted-foreground/50 mx-auto" />
                  <h3 className="text-lg font-medium text-foreground">
                    No subjects match your filter
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("")
                      setActiveFilter("All")
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Revision List */}
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <BookmarkCheck className="h-4 w-4 text-warning" />
                    Revision List
                  </span>
                  <Badge variant="secondary">{revisionList.length}</Badge>
                </CardTitle>
                <CardDescription>
                  Topics you marked to revisit before interviews
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {revisionList.length > 0 ? (
                  revisionList.map(({ topic, record }) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => openTopicModal(topic)}
                      className="w-full text-left rounded-lg border border-border/70 bg-background/60 p-3 hover:border-primary/40 transition-colors space-y-1 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-foreground truncate">
                        {topic.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {record.subjectName} • {record.progressPercent}%
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No topics marked for revision yet. Open any topic and toggle{" "}
                    <strong>Mark for Revision</strong>.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recommended Based on Profile Skills */}
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Recommended for Your Skills
                </CardTitle>
                <CardDescription>
                  Matched from your Profile skills ({userContext.skills.slice(0, 4).join(", ")})
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {recommendedForSkills.length > 0 ? (
                  recommendedForSkills.slice(0, 5).map((topic) => {
                    const subj = subjectsById.get(topic.subjectId)
                    const rec = findProgressRecordForTopic(topic, records)
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => openTopicModal(topic)}
                        className="w-full text-left rounded-lg border border-border/70 bg-background/60 p-3 hover:border-primary/40 transition-colors space-y-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground truncate">
                            {topic.name}
                          </span>
                          <Badge variant="outline" className="text-[10px] shrink-0">
                            {rec?.status === "completed" ? "Done" : `${rec?.progressPercent ?? 0}%`}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {subj?.name}
                        </p>
                      </button>
                    )
                  })
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Add skills in{" "}
                    <Link href="/profile" className="text-primary hover:underline">
                      Profile
                    </Link>{" "}
                    to see matching preparation topics.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recent Learning Activity */}
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Recent Learning Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {recentActivity.length > 0 ? (
                  recentActivity.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-border/60 bg-secondary/20 p-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate flex items-center gap-1.5">
                          {item.status === "completed" && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                          )}
                          <span className="truncate">{item.topicName}</span>
                        </p>
                        <p className="text-muted-foreground truncate">
                          {item.subjectName} • {item.progressPercent}%
                        </p>
                      </div>
                      <span className="text-muted-foreground shrink-0">
                        {formatRelativeDate(item.updatedAt)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No recorded study sessions yet. Open any subject to start tracking
                    progress.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {selectedTopic && (
        <TopicDetailModal
          key={`${selectedTopic.topic.id}-${
            findProgressRecordForTopic(selectedTopic.topic, records)?.updatedAt ?? "new"
          }`}
          topic={selectedTopic.topic}
          subject={selectedTopic.subject}
          record={findProgressRecordForTopic(selectedTopic.topic, records)}
          isSaving={isSaving}
          onClose={() => setSelectedTopic(null)}
          onSave={saveTopicProgress}
        />
      )}
    </div>
  )
}
