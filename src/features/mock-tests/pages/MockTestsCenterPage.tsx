"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import type { MockTestDifficulty } from "@/features/analytics/types/analytics"
import { MockTestResultView } from "@/features/mock-tests/components/MockTestResultView"
import { MockTestRunner } from "@/features/mock-tests/components/MockTestRunner"
import { useMockTestsWorkspace } from "@/features/mock-tests/hooks/useMockTestsWorkspace"
import { cn } from "@/lib/utils"
import { formatCalendarDate } from "@/shared/utils/formatters"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  History,
  Play,
  Trash2,
} from "lucide-react"

const DURATION_OPTIONS = [5, 10, 15, 20, 30]
const QUESTION_COUNT_PRESETS = [3, 5, 6, 9, 10, 15, 20]

export function MockTestsCenterPage() {
  const {
    categories,
    history,
    analyticsSummary,
    activeSession,
    activeQuestions,
    remainingSeconds,
    stage,
    resultView,
    pendingConfig,
    availableForConfig,
    isLoading,
    isSubmitting,
    error,
    setStage,
    updateConfig,
    selectCategory,
    startAssessment,
    selectAnswer,
    clearAnswer,
    toggleMarkForReview,
    goToQuestion,
    submitTest,
    abandonActiveTest,
    openHistoryResult,
    refresh,
  } = useMockTestsWorkspace()

  const selectedCategoryDef = React.useMemo(
    () => categories.find((c) => c.id === pendingConfig.category) ?? null,
    [categories, pendingConfig.category]
  )

  const questionCountOptions = React.useMemo(() => {
    if (availableForConfig <= 0) return []
    const valid = QUESTION_COUNT_PRESETS.filter((n) => n <= availableForConfig)
    if (!valid.includes(availableForConfig)) {
      valid.push(availableForConfig)
    }
    return Array.from(new Set(valid)).sort((a, b) => a - b)
  }, [availableForConfig])

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Mock Tests</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (stage === "testing" && activeSession && activeQuestions.length > 0) {
    return (
      <MockTestRunner
        session={activeSession}
        questions={activeQuestions}
        remainingSeconds={remainingSeconds}
        isSubmitting={isSubmitting}
        onSelectAnswer={selectAnswer}
        onClearAnswer={clearAnswer}
        onToggleMarkForReview={toggleMarkForReview}
        onGoToQuestion={goToQuestion}
        onSubmit={() => void submitTest("manual")}
      />
    )
  }

  if (stage === "result" && resultView) {
    return (
      <MockTestResultView
        result={resultView.result}
        questions={resultView.questions}
        onBackToCenter={() => setStage("lobby")}
      />
    )
  }

  if (stage === "instructions") {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStage("lobby")}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Configuration
        </Button>

        <Card className="border-primary/25 bg-card/85">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary text-sm font-semibold">
              <ClipboardCheck className="h-4 w-4" />
              Pre-Assessment Instructions
            </div>
            <CardTitle className="text-2xl font-heading">
              {pendingConfig.category} ({pendingConfig.difficulty})
            </CardTitle>
            <CardDescription>
              Review the assessment rules carefully before starting the countdown timer.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="text-sm font-semibold text-foreground mt-0.5 truncate">
                  {pendingConfig.category}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-xs text-muted-foreground">Difficulty</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {pendingConfig.difficulty}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-xs text-muted-foreground">Questions</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {pendingConfig.questionCount} MCQs
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {pendingConfig.durationMinutes} minutes
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Questions are presented one at a time with Previous/Next navigation and
                  a clickable Question Palette.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  You can select answers, clear answers, and mark questions for review at
                  any point before submitting.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  The countdown timer is anchored to a persisted expiration timestamp so
                  refreshing the page will not reset your remaining time.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  When time reaches zero, the assessment auto-submits once and reveals
                  scores, topic breakdown, and answer explanations.
                </span>
              </li>
            </ul>

            <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setStage("lobby")}>
                Change Configuration
              </Button>
              <Button
                type="button"
                disabled={availableForConfig <= 0}
                onClick={() => void startAssessment()}
              >
                <Play className="h-4 w-4" />
                Start Assessment
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // --- LOBBY VIEW (Categories, Configuration, History) ---
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header & Summary */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Mock Tests & Assessment Center
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Simulate timed placement assessments with question palettes, persistent
            countdowns, and full topic-wise review.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full lg:w-auto">
          <StatPill label="Completed" value={analyticsSummary.testsCompleted} />
          <StatPill
            label="Avg Score"
            value={
              analyticsSummary.averageScorePercent !== null
                ? `${analyticsSummary.averageScorePercent}%`
                : "N/A"
            }
          />
          <StatPill
            label="Avg Accuracy"
            value={
              analyticsSummary.averageAccuracyPercent !== null
                ? `${analyticsSummary.averageAccuracyPercent}%`
                : "N/A"
            }
          />
        </div>
      </div>

      {/* Active Unsubmitted Session Banner */}
      {activeSession && !activeSession.submitted && remainingSeconds > 0 && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground text-sm">
                  Assessment in progress: {activeSession.testName}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {Math.floor(remainingSeconds / 60)}m{" "}
                  {String(remainingSeconds % 60).padStart(2, "0")}s remaining •{" "}
                  {Object.keys(activeSession.answers).length}/
                  {activeSession.questionIds.length} answered
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void abandonActiveTest()}
                className="text-error border-error/30 hover:bg-error/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Discard
              </Button>
              <Button type="button" size="sm" onClick={() => setStage("testing")}>
                <Play className="h-3.5 w-3.5" />
                Resume Test
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configuration & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Categories Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-semibold">Test Categories</h2>
            <span className="text-xs text-muted-foreground">
              {categories.filter((c) => c.availableQuestionCount > 0).length} active
              MCQ banks
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {categories.map((cat) => {
              const isSelected = pendingConfig.category === cat.id
              const hasQuestions = cat.availableQuestionCount > 0

              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    if (hasQuestions) {
                      selectCategory(cat.id, cat.supportedDifficulties)
                    }
                  }}
                  role={hasQuestions ? "button" : undefined}
                  tabIndex={hasQuestions ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (hasQuestions && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault()
                      selectCategory(cat.id, cat.supportedDifficulties)
                    }
                  }}
                  className={cn(
                    "rounded-xl border p-4 transition-all space-y-2.5",
                    hasQuestions
                      ? isSelected
                        ? "border-primary bg-primary/5 ring-1 ring-primary cursor-pointer"
                        : "border-border bg-card/80 hover:border-primary/40 cursor-pointer"
                      : "border-border/60 bg-secondary/20 opacity-85"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heading text-base font-semibold text-foreground">
                      {cat.name}
                    </h3>
                    <Badge
                      variant={hasQuestions ? "secondary" : "outline"}
                      className="text-[11px] shrink-0"
                    >
                      {cat.availableQuestionCount} Qs
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {cat.description}
                  </p>

                  {cat.limitationNote && (
                    <div className="rounded-lg border border-border/70 bg-background/60 p-2.5 text-[11px] text-muted-foreground flex items-start gap-2">
                      <AlertCircle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p>{cat.limitationNote}</p>
                        {cat.studyRoute && (
                          <Link
                            href={cat.studyRoute}
                            className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
                          >
                            Study in workspace
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Configuration Panel */}
        <Card className="border-primary/20 bg-card/85 sticky top-20">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Configure Assessment
            </CardTitle>
            <CardDescription>
              Options automatically match available verified questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="mt-category">Test Category</Label>
              <select
                id="mt-category"
                value={pendingConfig.category}
                onChange={(e) => {
                  const found = categories.find((c) => c.id === e.target.value)
                  if (found && found.availableQuestionCount > 0) {
                    selectCategory(found.id, found.supportedDifficulties)
                  }
                }}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                {categories
                  .filter((c) => c.availableQuestionCount > 0)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.availableQuestionCount} Qs)
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mt-difficulty">Difficulty</Label>
              <select
                id="mt-difficulty"
                value={pendingConfig.difficulty}
                onChange={(e) =>
                  updateConfig("difficulty", e.target.value as MockTestDifficulty)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                {(selectedCategoryDef?.supportedDifficulties ?? ["Mixed"]).map(
                  (diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mt-count">
                Number of Questions (max {availableForConfig})
              </Label>
              <select
                id="mt-count"
                value={pendingConfig.questionCount}
                onChange={(e) =>
                  updateConfig("questionCount", Number(e.target.value))
                }
                disabled={questionCountOptions.length === 0}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                {questionCountOptions.map((n) => (
                  <option key={n} value={n}>
                    {n} Questions
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mt-duration">Duration</Label>
              <select
                id="mt-duration"
                value={pendingConfig.durationMinutes}
                onChange={(e) =>
                  updateConfig("durationMinutes", Number(e.target.value))
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                {DURATION_OPTIONS.map((mins) => (
                  <option key={mins} value={mins}>
                    {mins} Minutes
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              className="w-full"
              disabled={availableForConfig <= 0}
              onClick={() => setStage("instructions")}
            >
              Continue to Instructions
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Test History */}
      <Card className="border-border/80 bg-card/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Completed Assessment History
          </CardTitle>
          <CardDescription>
            Previous attempts are preserved permanently—open any result to review
            explanations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No completed mock tests yet. Configure and complete an assessment above to
              build your history.
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => {
                const topics = item.topicBreakdown.map((t) => t.topic).slice(0, 3)
                const mins = Math.floor(item.timeSpentSeconds / 60)
                const secs = item.timeSpentSeconds % 60
                return (
                  <div
                    key={item.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/60 p-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading font-semibold text-foreground">
                          {item.testName || item.categoryLabel || item.category}
                        </p>
                        {item.difficulty && (
                          <Badge variant="outline" className="text-[11px]">
                            {item.difficulty}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatCalendarDate(item.completedAt)} • Duration: {mins}m{" "}
                        {String(secs).padStart(2, "0")}s
                        {topics.length > 0 ? ` • Topics: ${topics.join(", ")}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <Badge variant="secondary">
                        Score: {item.correct}/{item.totalQuestions}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="border-success/40 bg-success/10 text-success"
                      >
                        Accuracy: {item.accuracy}%
                      </Badge>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void openHistoryResult(item.id)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Result
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="border-border/80 bg-card/70 shadow-sm">
      <CardContent className="p-3.5">
        <p className="text-[11px] text-muted-foreground truncate">{label}</p>
        <p className="text-lg sm:text-xl font-bold font-heading text-foreground mt-0.5">
          {value}
        </p>
      </CardContent>
    </Card>
  )
}
