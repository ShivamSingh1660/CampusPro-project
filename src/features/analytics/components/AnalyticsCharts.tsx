"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  AptitudeAnalyticsSummary,
  CareerAnalyticsSummary,
  CodingAnalyticsSummary,
  PreparationAnalyticsSummary,
  WeeklyActivityPoint,
} from "@/features/analytics/utils/analyticsCalculations"
import { APPLICATION_STATUS_ORDER } from "@/features/analytics/utils/analyticsCalculations"
import { APPLICATION_STATUS_STYLES } from "@/features/applications/components/statusStyles"
import { cn } from "@/lib/utils"
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Code2,
  Target,
} from "lucide-react"

export function ApplicationsStatusChart({
  career,
}: {
  career: CareerAnalyticsSummary
}) {
  const total = career.totalApplications

  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-primary" />
          Applications by Status
        </CardTitle>
        <CardDescription>
          Live pipeline distribution from Application Tracker ({total} total)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyChartState
            message="No job applications recorded yet."
            actionHref="/jobs"
            actionLabel="Browse Jobs"
          />
        ) : (
          <div className="space-y-3">
            {APPLICATION_STATUS_ORDER.map((status) => {
              const count = career.countByStatus[status]
              const percent = Math.round((count / total) * 100)
              const style = APPLICATION_STATUS_STYLES[status]
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full", style.dotClass)} />
                      {status}
                    </span>
                    <span className="text-muted-foreground">
                      {count} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-500", style.dotClass)}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function WeeklyActivityChart({
  hasActivity,
  points,
}: {
  hasActivity: boolean
  points: WeeklyActivityPoint[]
}) {
  const maxCount = Math.max(1, ...points.map((p) => p.count))

  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Weekly Activity Trend
        </CardTitle>
        <CardDescription>
          Recorded actions across modules over the last 7 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!hasActivity ? (
          <EmptyChartState
            message="No timestamped activity recorded in the last 7 days."
            actionHref="/jobs"
            actionLabel="Start Exploring"
          />
        ) : (
          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
            {points.map((pt) => {
              const heightPercent =
                pt.count > 0 ? Math.max(12, Math.round((pt.count / maxCount) * 100)) : 4
              return (
                <div
                  key={pt.dateKey}
                  className="flex flex-col items-center justify-end gap-1.5 h-full min-w-0"
                >
                  <span className="text-[11px] font-semibold text-foreground">
                    {pt.count}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      title={`${pt.dateKey}: ${pt.count} event(s)`}
                      className={cn(
                        "w-full max-w-[32px] rounded-t-md transition-all duration-500",
                        pt.count > 0 ? "bg-primary" : "bg-secondary"
                      )}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground truncate">
                    {pt.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function CodingDifficultyChart({
  coding,
}: {
  coding: CodingAnalyticsSummary
}) {
  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" />
          Coding Difficulty Distribution
        </CardTitle>
        <CardDescription>
          Catalog problems vs recorded attempts & solved problems
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {coding.difficultyBreakdown.map((row) => {
          const solvedPct =
            row.totalInCatalog > 0
              ? Math.round((row.solved / row.totalInCatalog) * 100)
              : 0
          const attemptedPct =
            row.totalInCatalog > 0
              ? Math.round((row.attempted / row.totalInCatalog) * 100)
              : 0

          const barColor =
            row.difficulty === "Easy"
              ? "bg-success"
              : row.difficulty === "Medium"
              ? "bg-warning"
              : "bg-error"

          return (
            <div key={row.difficulty} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{row.difficulty}</span>
                <span className="text-muted-foreground">
                  Solved {row.solved}/{row.totalInCatalog} • Attempted {row.attempted}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-primary/25 rounded-full transition-all"
                  style={{ width: `${attemptedPct}%` }}
                />
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-all",
                    barColor
                  )}
                  style={{ width: `${solvedPct}%` }}
                />
              </div>
            </div>
          )
        })}

        {!coding.hasRecordedData && (
          <p className="text-xs text-muted-foreground pt-1">
            No recorded coding attempts or solves yet. Run, submit, or mark problems
            solved in{" "}
            <Link href="/coding" className="text-primary font-medium hover:underline">
              Coding Practice
            </Link>{" "}
            to populate live metrics.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export function AptitudeTopicChart({
  aptitude,
}: {
  aptitude: AptitudeAnalyticsSummary
}) {
  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          Aptitude Accuracy by Topic
        </CardTitle>
        <CardDescription>
          Calculated strictly from completed Aptitude Practice sessions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!aptitude.hasRecordedData || aptitude.topicPerformance.length === 0 ? (
          <EmptyChartState
            message="No completed aptitude sessions yet. Complete a practice or timed test to view topic accuracy."
            actionHref="/aptitude"
            actionLabel="Start Aptitude Practice"
          />
        ) : (
          <div className="space-y-3">
            {aptitude.topicPerformance.map((topic) => (
              <div key={topic.topic} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-foreground truncate">
                    {topic.topic}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    {topic.correct}/{topic.attempted} ({topic.accuracy}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      topic.accuracy >= 75
                        ? "bg-success"
                        : topic.accuracy >= 50
                        ? "bg-warning"
                        : "bg-error"
                    )}
                    style={{ width: `${topic.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function PreparationSubjectChart({
  preparation,
}: {
  preparation: PreparationAnalyticsSummary
}) {
  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          Preparation Progress by Subject
        </CardTitle>
        <CardDescription>
          Derived from recorded Preparation Hub topic completions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!preparation.hasRecordedData ? (
          <EmptyChartState
            message="No persisted preparation progress records exist yet. Preparation Hub currently displays static topic previews without stored completion tracking."
            actionHref="/preparation"
            actionLabel="Open Preparation Hub"
          />
        ) : (
          <div className="space-y-3">
            {preparation.subjectBreakdown.map((subj) => (
              <div key={subj.subjectId} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-foreground truncate">
                    {subj.subjectName}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    {subj.progressPercent !== null ? `${subj.progressPercent}%` : "No data"}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${subj.progressPercent ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function EmptyChartState({
  message,
  actionHref,
  actionLabel,
}: {
  message: string
  actionHref: string
  actionLabel: string
}) {
  return (
    <div className="rounded-xl border border-dashed border-border py-8 px-4 text-center space-y-3">
      <BarChart3 className="h-8 w-8 text-muted-foreground/50 mx-auto" />
      <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
        {message}
      </p>
      <Link href={actionHref}>
        <Button type="button" variant="outline" size="sm">
          {actionLabel}
        </Button>
      </Link>
    </div>
  )
}
