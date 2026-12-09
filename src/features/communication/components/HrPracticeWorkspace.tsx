"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { resolveQuestionHrCategory } from "@/features/communication/utils/communicationCalculations"
import {
  HR_COMMUNICATION_CATEGORIES,
  type HrCommunicationCategory,
  type InterviewPrepQuestion,
  type PracticeStatus,
  type QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import { cn } from "@/lib/utils"
import { formatRelativeDate } from "@/shared/utils/formatters"
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Save,
  Search,
} from "lucide-react"

interface HrPracticeWorkspaceProps {
  questions: InterviewPrepQuestion[]
  practiceByQuestionId: Map<string, QuestionPracticeRecord>
  isSaving: boolean
  onSavePractice: (
    questionId: string,
    answer: string,
    status: PracticeStatus,
    toastMessage?: string
  ) => Promise<boolean>
  onToggleBookmark?: (questionId: string, nextBookmarked: boolean) => Promise<void>
}

export function HrPracticeWorkspace({
  questions,
  practiceByQuestionId,
  isSaving,
  onSavePractice,
  onToggleBookmark,
}: HrPracticeWorkspaceProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | HrCommunicationCategory
  >("All")
  const [statusFilter, setStatusFilter] = React.useState<"All" | PracticeStatus>("All")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedQuestionId, setSelectedQuestionId] = React.useState<string>(
    questions[0]?.id ?? ""
  )

  const filteredQuestions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return questions.filter((q) => {
      const cat = resolveQuestionHrCategory(q)
      if (selectedCategory !== "All" && cat !== selectedCategory) return false

      const record = practiceByQuestionId.get(q.id)
      const status: PracticeStatus = record?.status ?? "Not Started"
      if (statusFilter !== "All" && status !== statusFilter) return false

      if (query) {
        const match =
          q.question.toLowerCase().includes(query) ||
          cat.toLowerCase().includes(query) ||
          q.topic.toLowerCase().includes(query) ||
          (record?.answer.toLowerCase().includes(query) ?? false)
        if (!match) return false
      }
      return true
    })
  }, [questions, selectedCategory, statusFilter, searchQuery, practiceByQuestionId])

  const activeQuestion = React.useMemo(() => {
    return (
      filteredQuestions.find((q) => q.id === selectedQuestionId) ??
      filteredQuestions[0] ??
      null
    )
  }, [filteredQuestions, selectedQuestionId])

  const activeRecord = activeQuestion
    ? practiceByQuestionId.get(activeQuestion.id)
    : undefined

  return (
    <div className="space-y-5">
      {/* Category & Filter Bar */}
      <Card className="border-border/80 bg-card/80">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                HR &amp; Behavioral Question Bank
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Reuses shared question IDs with the{" "}
                <Link
                  href="/interviews"
                  className="text-primary font-medium hover:underline inline-flex items-center gap-0.5"
                >
                  Interview Hub <ExternalLink className="h-3 w-3" />
                </Link>
                — changes sync automatically.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search questions or drafts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-background"
                />
              </div>

              <select
                aria-label="Filter by practice status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "All" | PracticeStatus)
                }
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="All">All Statuses</option>
                <option value="Not Started">Not Started</option>
                <option value="Practiced">Practiced</option>
                <option value="Needs Improvement">Needs Improvement</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge
              role="button"
              tabIndex={0}
              variant={selectedCategory === "All" ? "default" : "outline"}
              className="cursor-pointer px-2.5 py-1 text-xs"
              onClick={() => setSelectedCategory("All")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setSelectedCategory("All")
                }
              }}
            >
              All ({questions.length})
            </Badge>
            {HR_COMMUNICATION_CATEGORIES.map((category) => (
              <Badge
                key={category}
                role="button"
                tabIndex={0}
                variant={selectedCategory === category ? "default" : "outline"}
                className="cursor-pointer px-2.5 py-1 text-xs"
                onClick={() => setSelectedCategory(category)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setSelectedCategory(category)
                  }
                }}
              >
                {category}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Split Workspace: Questions List + Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2.5">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => {
              const rec = practiceByQuestionId.get(q.id)
              const status: PracticeStatus = rec?.status ?? "Not Started"
              const hasDraft = (rec?.answer.trim().length ?? 0) > 0
              const isSelected = activeQuestion?.id === q.id
              const category = resolveQuestionHrCategory(q)

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedQuestionId(q.id)}
                  className={cn(
                    "w-full text-left rounded-xl border p-4 transition-all space-y-2 cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-card/70 hover:border-primary/40"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge variant="outline" className="text-[11px]">
                      {category}
                    </Badge>
                    <div className="flex items-center gap-1.5">
                      {hasDraft && status === "Not Started" && (
                        <Badge variant="secondary" className="text-[10px]">
                          Draft Saved
                        </Badge>
                      )}
                      <PracticeStatusBadge status={status} />
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-foreground leading-snug">
                    {q.question}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      {q.section} • {q.difficulty}
                    </span>
                    {rec?.updatedAt && (
                      <span>Updated {formatRelativeDate(rec.updatedAt)}</span>
                    )}
                  </div>
                </button>
              )
            })
          ) : (
            <Card className="border-border/70 bg-card/70">
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                No HR or Behavioral questions match your filter.
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          {activeQuestion ? (
            <QuestionPracticeEditor
              key={`${activeQuestion.id}::${activeRecord?.updatedAt ?? "none"}`}
              question={activeQuestion}
              record={activeRecord}
              isSaving={isSaving}
              onSavePractice={onSavePractice}
              onToggleBookmark={onToggleBookmark}
            />
          ) : (
            <Card className="border-border/70 bg-card/70">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Select a question from the list to write and practice your response.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function QuestionPracticeEditor({
  question,
  record,
  isSaving,
  onSavePractice,
  onToggleBookmark,
}: {
  question: InterviewPrepQuestion
  record?: QuestionPracticeRecord
  isSaving: boolean
  onSavePractice: (
    questionId: string,
    answer: string,
    status: PracticeStatus,
    toastMessage?: string
  ) => Promise<boolean>
  onToggleBookmark?: (questionId: string, nextBookmarked: boolean) => Promise<void>
}) {
  const [draft, setDraft] = React.useState(record?.answer ?? "")
  const [showSample, setShowSample] = React.useState(false)
  const currentStatus: PracticeStatus = record?.status ?? "Not Started"
  const category = resolveQuestionHrCategory(question)

  return (
    <Card className="border-border/80 bg-card/85 shadow-sm">
      <CardHeader className="pb-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{category}</Badge>
            <Badge variant="secondary">{question.section}</Badge>
            <Badge variant="outline">{question.difficulty}</Badge>
          </div>
          <div className="flex items-center gap-2">
            {onToggleBookmark && (
              <Button
                type="button"
                variant={record?.bookmarked ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  void onToggleBookmark(question.id, !record?.bookmarked)
                }
              >
                {record?.bookmarked ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    Save
                  </>
                )}
              </Button>
            )}
            <PracticeStatusBadge status={currentStatus} />
          </div>
        </div>
        <CardTitle className="text-lg font-heading leading-snug">
          {question.question}
        </CardTitle>
        <CardDescription>
          Write your structured answer draft below, then mark your readiness status.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-lg border border-border/70 bg-secondary/25 p-3.5 space-y-1.5">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-primary" />
            Framing Tips
          </p>
          <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
            {question.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        {question.sampleAnswer && (
          <div className="space-y-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-primary"
              onClick={() => setShowSample((prev) => !prev)}
            >
              {showSample ? "Hide Example Structure" : "View Example Structure"}
            </Button>
            {showSample && (
              <div className="rounded-lg border border-primary/25 bg-primary/5 p-3 text-xs text-foreground/90 leading-relaxed">
                {question.sampleAnswer}
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor={`hr_answer_${question.id}`}
              className="font-medium text-foreground"
            >
              Your Saved Answer Draft
            </label>
            <span className="text-muted-foreground">
              {draft.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <textarea
            id={`hr_answer_${question.id}`}
            rows={6}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write your tailored answer using concrete examples or the STAR framework..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() =>
              void onSavePractice(
                question.id,
                draft,
                currentStatus,
                "Answer draft saved"
              )
            }
          >
            <Save className="h-3.5 w-3.5" />
            Save Answer Draft
          </Button>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={currentStatus === "Needs Improvement" ? "default" : "outline"}
              size="sm"
              disabled={isSaving}
              onClick={() =>
                void onSavePractice(
                  question.id,
                  draft,
                  "Needs Improvement",
                  "Marked as Needs Improvement"
                )
              }
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Needs Improvement
            </Button>
            <Button
              type="button"
              variant={currentStatus === "Practiced" ? "default" : "secondary"}
              size="sm"
              disabled={isSaving}
              onClick={() =>
                void onSavePractice(
                  question.id,
                  draft,
                  "Practiced",
                  "Marked as Practiced"
                )
              }
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Practiced
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PracticeStatusBadge({ status }: { status: PracticeStatus }) {
  if (status === "Practiced") {
    return (
      <Badge variant="success" className="text-[11px]">
        Practiced
      </Badge>
    )
  }
  if (status === "Needs Improvement") {
    return (
      <Badge variant="warning" className="text-[11px]">
        Needs Improvement
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="text-[11px] text-muted-foreground">
      Not Started
    </Badge>
  )
}
