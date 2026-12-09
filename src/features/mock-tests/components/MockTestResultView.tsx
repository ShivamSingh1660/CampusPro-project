"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { AptitudeSessionRecord } from "@/features/analytics/types/analytics"
import type { MockTestQuestion } from "@/features/mock-tests/types/mockTest"
import { cn } from "@/lib/utils"
import { formatCalendarDate } from "@/shared/utils/formatters"
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Trophy,
  XCircle,
} from "lucide-react"

interface MockTestResultViewProps {
  result: AptitudeSessionRecord
  questions: MockTestQuestion[]
  onBackToCenter: () => void
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}m ${String(secs).padStart(2, "0")}s`
}

export function MockTestResultView({
  result,
  questions,
  onBackToCenter,
}: MockTestResultViewProps) {
  const scorePercent =
    result.totalQuestions > 0
      ? Math.round((result.correct / result.totalQuestions) * 1000) / 10
      : 0

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onBackToCenter} className="-ml-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Assessment Center
        </Button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{result.categoryLabel || result.category}</Badge>
          {result.difficulty && <Badge variant="outline">{result.difficulty}</Badge>}
          <span>Completed {formatCalendarDate(result.completedAt)}</span>
        </div>
      </div>

      {/* Hero Score Banner */}
      <Card className="border-primary/25 bg-card/80">
        <CardContent className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-primary font-semibold text-sm">
              <Trophy className="h-4 w-4" />
              Assessment Complete
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading">
              {result.testName || `${result.category} Assessment`}
            </h1>
            <p className="text-sm text-muted-foreground">
              Review your breakdown, topic accuracy, and step-by-step explanations below.
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Score</p>
              <p className="text-3xl font-bold font-heading text-primary">
                {result.correct}/{result.totalQuestions}
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                {scorePercent}%
              </p>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Accuracy</p>
              <p className="text-3xl font-bold font-heading text-success">
                {result.accuracy}%
              </p>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDuration(result.timeSpentSeconds)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Breakdown Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <SummaryTile label="Total Questions" value={result.totalQuestions} />
        <SummaryTile label="Attempted" value={result.attempted} />
        <SummaryTile label="Correct" value={result.correct} tone="success" />
        <SummaryTile label="Incorrect" value={result.incorrect} tone="error" />
        <SummaryTile label="Unanswered" value={result.unanswered} />
        <SummaryTile label="Time Taken" value={formatDuration(result.timeSpentSeconds)} />
      </div>

      {/* Topic-wise Performance */}
      {result.topicBreakdown.length > 0 && (
        <Card className="border-border/80 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Topic-wise Performance</CardTitle>
            <CardDescription>
              Accuracy computed from your answered questions per topic
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.topicBreakdown.map((item) => {
              const topicAcc =
                item.attempted > 0
                  ? Math.round((item.correct / item.attempted) * 100)
                  : 0
              return (
                <div
                  key={item.topic}
                  className="rounded-xl border border-border/70 bg-background/60 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-sm gap-2">
                    <span className="font-medium text-foreground truncate">
                      {item.topic}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {item.correct}/{item.attempted} ({topicAcc}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        topicAcc >= 75
                          ? "bg-success"
                          : topicAcc >= 50
                          ? "bg-warning"
                          : "bg-error"
                      )}
                      style={{ width: `${topicAcc}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* Question-by-Question Review & Explanations */}
      <div className="space-y-4">
        <h2 className="font-heading text-xl font-bold">
          Question-by-Question Answer Key & Explanations
        </h2>

        {questions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Detailed question items were not stored for this legacy record.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const userAns = result.answers?.[q.id]
              const isUnanswered = userAns === undefined
              const isCorrect = userAns === q.correctAnswer

              return (
                <Card key={q.id} className="border-border/80 bg-card/80">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{q.topic}</Badge>
                        <Badge variant="outline">{q.difficulty}</Badge>
                      </div>
                      {isUnanswered ? (
                        <Badge variant="outline" className="gap-1 text-muted-foreground">
                          <HelpCircle className="h-3.5 w-3.5" />
                          Unanswered
                        </Badge>
                      ) : isCorrect ? (
                        <Badge
                          variant="outline"
                          className="border-success/40 bg-success/10 text-success gap-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Correct
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-error/40 bg-error/10 text-error gap-1"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Incorrect
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-base sm:text-lg leading-relaxed whitespace-pre-wrap pt-1">
                      {idx + 1}. {q.question}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isAnswerKey = optIdx === q.correctAnswer
                        const isUserPick = optIdx === userAns
                        return (
                          <div
                            key={optIdx}
                            className={cn(
                              "rounded-lg border px-3.5 py-2.5 text-sm flex items-center justify-between gap-2",
                              isAnswerKey
                                ? "border-success bg-success/10 text-success font-medium"
                                : isUserPick && !isCorrect
                                ? "border-error bg-error/10 text-error"
                                : "border-border bg-background/50 text-foreground"
                            )}
                          >
                            <span>
                              <span className="font-semibold mr-2">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </span>
                            {isAnswerKey && (
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            )}
                            {isUserPick && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0" />
                            )}
                          </div>
                        )
                      })}
                    </div>

                    <div className="rounded-xl border border-info/25 bg-info/5 p-3.5 text-sm space-y-1">
                      <p className="font-semibold text-info text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        Explanation
                      </p>
                      <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">
                        {q.explanation}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryTile({
  label,
  value,
  tone,
}: {
  label: string
  value: string | number
  tone?: "success" | "error"
}) {
  return (
    <Card className="border-border/80 bg-card/70">
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={cn(
            "text-2xl font-bold font-heading mt-0.5",
            tone === "success"
              ? "text-success"
              : tone === "error"
              ? "text-error"
              : "text-foreground"
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  )
}
