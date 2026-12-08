"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ActivityTimelineCard } from "@/features/analytics/components/ActivityTimelineCard"
import {
  ApplicationsStatusChart,
  AptitudeTopicChart,
  CodingDifficultyChart,
  PreparationSubjectChart,
  WeeklyActivityChart,
} from "@/features/analytics/components/AnalyticsCharts"
import { useAnalyticsWorkspace } from "@/features/analytics/hooks/useAnalyticsWorkspace"
import { formatCalendarDate, formatRelativeDate } from "@/shared/utils/formatters"
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  RefreshCw,
  Target,
  Trophy,
  Users,
} from "lucide-react"

export function AnalyticsDashboardPage() {
  const { report, isLoading, error, refresh } = useAnalyticsWorkspace()

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Analytics</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { overview, preparation, coding, aptitude, career, weeklyActivity, timeline } =
    report

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Analytics & Progress Insights
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Real metrics derived directly from your recorded CampusPro activity—no
            estimated or fabricated scores.
          </p>
        </div>

        <Button type="button" variant="outline" onClick={() => void refresh()}>
          <RefreshCw className="h-4 w-4" />
          Refresh Insights
        </Button>
      </div>

      {/* Overview Cards */}
      <section aria-label="Analytics Overview" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <OverviewCard
          label="Overall Prep"
          value={
            overview.preparationProgressPercent !== null
              ? `${overview.preparationProgressPercent}%`
              : "Unavailable"
          }
          sublabel={
            preparation.hasRecordedData
              ? `${preparation.completedCount} completed`
              : "No prep logs yet"
          }
          icon={<BookOpen className="h-4 w-4 text-primary" />}
        />

        <OverviewCard
          label="Coding Progress"
          value={
            overview.codingProgressPercent !== null
              ? `${overview.codingProgressPercent}%`
              : "No Attempts"
          }
          sublabel={
            coding.hasRecordedData
              ? `${coding.problemsSolved}/${coding.totalCatalogProblems} solved`
              : "Solve in Coding"
          }
          icon={<Code2 className="h-4 w-4 text-success" />}
        />

        <OverviewCard
          label="Aptitude Accuracy"
          value={
            overview.aptitudeAccuracyPercent !== null
              ? `${overview.aptitudeAccuracyPercent}%`
              : "No Sessions"
          }
          sublabel={
            aptitude.hasRecordedData
              ? `${aptitude.sessionsCompleted} session(s)`
              : "Take test in Aptitude"
          }
          icon={<Target className="h-4 w-4 text-warning" />}
        />

        <OverviewCard
          label="Total Applications"
          value={String(overview.totalApplications)}
          sublabel={`Offer rate: ${career.offerRate}%`}
          icon={<Briefcase className="h-4 w-4 text-info" />}
        />

        <OverviewCard
          label="Interview Count"
          value={String(overview.interviewCount)}
          sublabel={`${career.upcomingInterviewsCount} upcoming`}
          icon={<Users className="h-4 w-4 text-primary" />}
        />

        <OverviewCard
          label="Interview Prep"
          value={
            overview.interviewPrepPercent !== null
              ? `${overview.interviewPrepPercent}%`
              : "Not Started"
          }
          sublabel={
            overview.interviewPrepPercent !== null
              ? `${career.interviewPracticedCount}/${career.totalInterviewQuestions} Qs`
              : "Practice in Interviews"
          }
          icon={<Trophy className="h-4 w-4 text-success" />}
        />
      </section>

      {/* Career & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <ApplicationsStatusChart career={career} />
        <WeeklyActivityChart
          hasActivity={weeklyActivity.hasActivity}
          points={weeklyActivity.points}
        />
      </div>

      {/* Career Metrics Strip */}
      <Card className="border-border/80 bg-card/80">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Career Pipeline Summary</CardTitle>
              <CardDescription>
                Shared calculations from Application Tracker, Jobs, and Interview Hub
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/applications">
                <Button type="button" variant="outline" size="sm">
                  Open Tracker
                </Button>
              </Link>
              <Link href="/interviews">
                <Button type="button" variant="outline" size="sm">
                  Open Interviews
                </Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <MiniStat label="Saved Jobs" value={career.savedJobsCount} />
          <MiniStat label="Offers" value={career.offerCount} />
          <MiniStat label="Offer Rate" value={`${career.offerRate}%`} />
          <MiniStat label="Rejection Rate" value={`${career.rejectionRate}%`} />
          <MiniStat label="Upcoming Int." value={career.upcomingInterviewsCount} />
          <MiniStat label="Completed Int." value={career.completedInterviewsCount} />
          <MiniStat label="Pending Prep" value={career.pendingInterviewPrepCount} />
        </CardContent>
      </Card>

      {/* Coding & Aptitude Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Coding Panel */}
        <div className="space-y-6">
          <CodingDifficultyChart coding={coding} />

          <Card className="border-border/80 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Coding Practice Details</CardTitle>
              <CardDescription>
                Actual stored attempts and user-confirmed solves
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MiniStat label="Attempted" value={coding.problemsAttempted} />
                <MiniStat label="Solved" value={coding.problemsSolved} />
                <MiniStat label="Code Runs" value={coding.totalSubmissions} />
                <MiniStat
                  label="Accuracy"
                  value={
                    coding.accuracyPercentage !== null
                      ? `${coding.accuracyPercentage}%`
                      : "N/A"
                  }
                />
              </div>

              {coding.hasRecordedData ? (
                <>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Topic Performance (Attempted)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {coding.topicPerformance
                        .filter((t) => t.attempted > 0)
                        .map((topic) => (
                          <Badge key={topic.topic} variant="secondary" className="text-xs">
                            {topic.topic}: {topic.solved}/{topic.attempted} solved
                          </Badge>
                        ))}
                    </div>
                  </div>

                  {coding.recentActivity.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Recent Coding Activity
                      </p>
                      <div className="space-y-2">
                        {coding.recentActivity.map((rec) => (
                          <Link
                            key={rec.id}
                            href={`/coding/${rec.slug}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs hover:border-primary/40 transition-colors"
                          >
                            <span className="font-medium text-foreground truncate">
                              {rec.title} ({rec.difficulty})
                            </span>
                            <span className="text-muted-foreground shrink-0">
                              {rec.solved ? "Solved" : `${rec.attemptsCount} run(s)`} •{" "}
                              {formatRelativeDate(rec.updatedAt)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No coding submissions recorded yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Aptitude Panel */}
        <div className="space-y-6">
          <AptitudeTopicChart aptitude={aptitude} />

          <Card className="border-border/80 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Aptitude Sessions & Weak Topics</CardTitle>
              <CardDescription>
                Derived from completed sessions in Aptitude Practice
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MiniStat label="Attempted Qs" value={aptitude.questionsAttempted} />
                <MiniStat label="Correct" value={aptitude.correctAnswers} />
                <MiniStat label="Incorrect" value={aptitude.incorrectAnswers} />
                <MiniStat
                  label="Avg Score"
                  value={
                    aptitude.averageScorePercent !== null
                      ? `${aptitude.averageScorePercent}%`
                      : "N/A"
                  }
                />
              </div>

              {aptitude.weakTopics.length > 0 && (
                <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 space-y-1.5">
                  <p className="text-xs font-semibold text-warning flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Weak Topics (&lt; 60% accuracy)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {aptitude.weakTopics.map((topic) => (
                      <Badge
                        key={topic.topic}
                        variant="outline"
                        className="border-warning/40 text-warning text-xs"
                      >
                        {topic.topic} ({topic.accuracy}%)
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {aptitude.testHistory.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Test History
                  </p>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {aptitude.testHistory.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {session.category} ({session.mode})
                          </p>
                          <p className="text-muted-foreground">
                            {formatCalendarDate(session.completedAt)}
                          </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                          {session.correct}/{session.totalQuestions} ({session.accuracy}%)
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No aptitude test history recorded yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preparation Analytics & Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <PreparationSubjectChart preparation={preparation} />

          <Card className="border-border/80 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Preparation Topic Breakdown</CardTitle>
              <CardDescription>
                Completed, in-progress, and attention-needed topics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <MiniStat label="Completed" value={preparation.completedCount} />
                <MiniStat label="In Progress" value={preparation.inProgressCount} />
                <MiniStat label="Not Started" value={preparation.notStartedCount} />
              </div>

              {preparation.recentlyCompleted.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Recently Completed
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {preparation.recentlyCompleted.map((item) => (
                      <Badge key={item.id} variant="success" className="gap-1 text-xs">
                        <CheckCircle2 className="h-3 w-3" />
                        {item.topicName}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {preparation.topicsNeedingAttention.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Topics Needing Attention
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {preparation.topicsNeedingAttention.map((item) => (
                      <Badge
                        key={item.id}
                        variant="outline"
                        className="border-warning/40 text-warning text-xs"
                      >
                        {item.topicName} ({item.progressPercent}%)
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <ActivityTimelineCard timeline={timeline} />
      </div>
    </div>
  )
}

function OverviewCard({
  label,
  value,
  sublabel,
  icon,
}: {
  label: string
  value: string
  sublabel: string
  icon: React.ReactNode
}) {
  return (
    <Card className="border-border/80 bg-card/70 shadow-sm">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-1.5 text-xs font-medium text-muted-foreground">
          <span className="truncate">{label}</span>
          <span className="shrink-0">{icon}</span>
        </div>
        <p className="text-xl sm:text-2xl font-bold font-heading text-foreground truncate">
          {value}
        </p>
        <p className="text-[11px] text-muted-foreground truncate">{sublabel}</p>
      </CardContent>
    </Card>
  )
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border/70 bg-secondary/30 p-3">
      <p className="text-[11px] text-muted-foreground truncate">{label}</p>
      <p className="text-lg font-bold font-heading text-foreground mt-0.5">{value}</p>
    </div>
  )
}
