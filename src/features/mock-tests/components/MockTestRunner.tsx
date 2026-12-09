"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  ActiveMockTestSession,
  MockTestQuestion,
} from "@/features/mock-tests/types/mockTest"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Send,
} from "lucide-react"

interface MockTestRunnerProps {
  session: ActiveMockTestSession
  questions: MockTestQuestion[]
  remainingSeconds: number
  isSubmitting: boolean
  onSelectAnswer: (questionId: number, optionIndex: number) => void
  onClearAnswer: (questionId: number) => void
  onToggleMarkForReview: (questionId: number) => void
  onGoToQuestion: (index: number) => void
  onSubmit: () => void
}

function formatCountdown(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function MockTestRunner({
  session,
  questions,
  remainingSeconds,
  isSubmitting,
  onSelectAnswer,
  onClearAnswer,
  onToggleMarkForReview,
  onGoToQuestion,
  onSubmit,
}: MockTestRunnerProps) {
  const [confirmingSubmit, setConfirmingSubmit] = React.useState(false)

  const currentIndex = session.currentIndex
  const currentQuestion = questions[currentIndex]

  const answeredCount = React.useMemo(
    () =>
      questions.filter((q) => session.answers[q.id] !== undefined).length,
    [questions, session.answers]
  )
  const markedCount = session.markedForReview.length
  const unansweredCount = questions.length - answeredCount

  if (!currentQuestion) return null

  const selectedOption = session.answers[currentQuestion.id]
  const isMarked = session.markedForReview.includes(currentQuestion.id)
  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 120

  return (
    <div className="space-y-6 pb-12">
      {/* Top Runner Bar */}
      <div className="sticky top-16 z-30 rounded-xl border border-border bg-surface/95 backdrop-blur-md p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-lg font-bold truncate">
              {session.testName}
            </h1>
            <Badge variant="outline" className="text-xs">
              Question {currentIndex + 1} of {questions.length}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {answeredCount} answered • {unansweredCount} unanswered • {markedCount}{" "}
            marked for review
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            aria-label="Time remaining"
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-bold",
              isLowTime
                ? "border-error/40 bg-error/10 text-error"
                : "border-primary/30 bg-primary/10 text-primary"
            )}
          >
            <Clock className="h-4 w-4" />
            {formatCountdown(remainingSeconds)}
          </div>

          <Button
            type="button"
            disabled={isSubmitting || session.submitted}
            onClick={() => setConfirmingSubmit(true)}
          >
            <Send className="h-4 w-4" />
            Submit Test
          </Button>
        </div>
      </div>

      {/* Confirmation Banner */}
      {confirmingSubmit && (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">
                  Confirm Assessment Submission
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You have answered {answeredCount} of {questions.length} questions (
                  {unansweredCount} unanswered, {markedCount} marked for review). Once
                  submitted, you cannot change your answers.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => setConfirmingSubmit(false)}
              >
                Continue Test
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isSubmitting || session.submitted}
                onClick={onSubmit}
              >
                {isSubmitting ? "Submitting..." : "Confirm Submit"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Layout: Question Card + Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Active Question */}
        <Card className="lg:col-span-2 border-border/80 bg-card/80">
          <CardHeader className="pb-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{currentQuestion.category}</Badge>
                <Badge variant="outline">{currentQuestion.topic}</Badge>
                <Badge variant="outline">{currentQuestion.difficulty}</Badge>
              </div>
              {isMarked && (
                <Badge
                  variant="outline"
                  className="border-warning/40 bg-warning/10 text-warning gap-1"
                >
                  <Flag className="h-3 w-3" />
                  Marked for Review
                </Badge>
              )}
            </div>
            <CardTitle className="text-lg sm:text-xl leading-relaxed whitespace-pre-wrap pt-1">
              {currentIndex + 1}. {currentQuestion.question}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectAnswer(currentQuestion.id, idx)}
                    className={cn(
                      "w-full text-left rounded-xl border p-4 text-sm transition-all flex items-center justify-between gap-3 cursor-pointer",
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary font-medium"
                        : "border-border bg-background/60 hover:bg-secondary/40 text-foreground"
                    )}
                  >
                    <span>
                      <span className="font-semibold text-primary mr-3">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Question Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/60">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant={isMarked ? "default" : "outline"}
                  size="sm"
                  onClick={() => onToggleMarkForReview(currentQuestion.id)}
                  className={cn(
                    isMarked &&
                      "bg-warning text-warning-foreground hover:bg-warning/90"
                  )}
                >
                  <Flag className="h-4 w-4" />
                  {isMarked ? "Unmark Review" : "Mark for Review"}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={selectedOption === undefined}
                  onClick={() => onClearAnswer(currentQuestion.id)}
                >
                  <Eraser className="h-4 w-4" />
                  Clear Answer
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentIndex === 0}
                  onClick={() => onGoToQuestion(currentIndex - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={currentIndex >= questions.length - 1}
                  onClick={() => onGoToQuestion(currentIndex + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Palette */}
        <Card className="border-border/80 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Question Palette</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = session.answers[q.id] !== undefined
                const marked = session.markedForReview.includes(q.id)
                const current = idx === currentIndex

                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Go to question ${idx + 1}`}
                    onClick={() => onGoToQuestion(idx)}
                    className={cn(
                      "h-9 rounded-lg border text-xs font-semibold transition-all cursor-pointer",
                      current && "ring-2 ring-primary ring-offset-1 ring-offset-background",
                      marked
                        ? "border-warning bg-warning/15 text-warning"
                        : answered
                        ? "border-success/40 bg-success/15 text-success"
                        : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-border/60 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-success/20 border border-success/40 inline-block" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-warning/20 border border-warning inline-block" />
                <span>Marked for Review ({markedCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-secondary/60 border border-border inline-block" />
                <span>Unanswered ({unansweredCount})</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
