"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  BEHAVIORAL_TOPICS,
  TECHNICAL_TOPICS,
} from "@/features/interviews/data/interviewQuestions"
import type {
  InterviewPracticeSection,
  InterviewPrepQuestion,
  PracticeStatus,
  QuestionPracticeRecord,
} from "@/features/interviews/types/interview"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Save,
  Search,
  Sparkles,
  Terminal,
  Users,
} from "lucide-react"

interface InterviewPrepWorkspaceProps {
  questions: InterviewPrepQuestion[]
  practiceByQuestionId: Map<string, QuestionPracticeRecord>
  practicedCount: number
  needsImprovementCount: number
  completionPercent: number
  isSaving?: boolean
  onSavePractice: (
    questionId: string,
    answer: string,
    status: PracticeStatus
  ) => Promise<boolean>
  onToggleBookmark?: (questionId: string, nextBookmarked: boolean) => Promise<void>
}

const SECTIONS: Array<{
  id: InterviewPracticeSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: "HR", label: "HR Interview", icon: Users },
  { id: "Technical", label: "Technical Interview", icon: Terminal },
  { id: "Behavioral", label: "Behavioral Interview", icon: Sparkles },
]

export function InterviewPrepWorkspace({
  questions,
  practiceByQuestionId,
  practicedCount,
  needsImprovementCount,
  completionPercent,
  isSaving = false,
  onSavePractice,
  onToggleBookmark,
}: InterviewPrepWorkspaceProps) {
  const [activeSection, setActiveSection] =
    React.useState<InterviewPracticeSection>("HR")
  const [activeTopic, setActiveTopic] = React.useState<string>("All")
  const [statusFilter, setStatusFilter] = React.useState<"All" | PracticeStatus>("All")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedQuestionId, setSelectedQuestionId] = React.useState<string>(
    questions[0]?.id ?? ""
  )

  const topicOptions = React.useMemo(() => {
    if (activeSection === "Technical") return ["All", ...TECHNICAL_TOPICS]
    if (activeSection === "Behavioral") return ["All", ...BEHAVIORAL_TOPICS]
    return ["All"]
  }, [activeSection])

  const filteredQuestions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return questions.filter((q) => {
      if (q.section !== activeSection) return false
      if (activeTopic !== "All" && q.topic !== activeTopic) return false

      const record = practiceByQuestionId.get(q.id)
      const currentStatus: PracticeStatus = record?.status ?? "Not Started"
      if (statusFilter !== "All" && currentStatus !== statusFilter) return false

      if (query) {
        const matches =
          q.question.toLowerCase().includes(query) ||
          q.topic.toLowerCase().includes(query)
        if (!matches) return false
      }
      return true
    })
  }, [questions, activeSection, activeTopic, statusFilter, searchQuery, practiceByQuestionId])

  const activeQuestion = React.useMemo(() => {
    return (
      filteredQuestions.find((q) => q.id === selectedQuestionId) ??
      filteredQuestions[0] ??
      null
    )
  }, [filteredQuestions, selectedQuestionId])

  const handleSectionChange = (section: InterviewPracticeSection) => {
    setActiveSection(section)
    setActiveTopic("All")
    const firstInSection = questions.find((q) => q.section === section)
    if (firstInSection) setSelectedQuestionId(firstInSection.id)
  }

  return (
    <div className="space-y-6">
      {/* Workspace Header & Progress */}
      <Card className="border-border/80 bg-card/80">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Interview Preparation Workspace
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Practice HR, Technical, and Behavioral questions, save your tailored
                answers, and track readiness.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {practicedCount} Practiced
              </Badge>
              <Badge variant="warning" className="gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                {needsImprovementCount} Needs Improvement
              </Badge>
              <Badge variant="secondary">
                {completionPercent}% Complete ({practicedCount}/{questions.length})
              </Badge>
            </div>
          </div>

          <Progress
            value={completionPercent}
            className="h-2 bg-secondary [&>div]:bg-primary"
          />

          {/* Section Tabs & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-2">
              {SECTIONS.map((sec) => {
                const Icon = sec.icon
                const isActive = activeSection === sec.id
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSectionChange(sec.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "border border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {sec.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search questions..."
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

          {/* Topic Filter Pills for Technical & Behavioral */}
          {topicOptions.length > 1 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {topicOptions.map((topic) => (
                <Badge
                  key={topic}
                  role="button"
                  tabIndex={0}
                  variant={activeTopic === topic ? "default" : "outline"}
                  className="cursor-pointer px-2.5 py-1 text-xs"
                  onClick={() => setActiveTopic(topic)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setActiveTopic(topic)
                    }
                  }}
                >
                  {topic}
                </Badge>
              ))}
            </div>
          )}

          {(activeSection === "HR" || activeSection === "Behavioral") && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2 text-xs">
              <span className="text-muted-foreground">
                Saved HR &amp; Behavioral answers stay synchronized with the{" "}
                <strong className="text-foreground">
                  HR &amp; Communication Studio
                </strong>{" "}
                (Self Introduction Builder &amp; Communication Exercises).
              </span>
              <Link
                href="/communication"
                className="font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Open Communication Studio
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Split Workspace: Question List + Answer Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2.5">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => {
              const record = practiceByQuestionId.get(q.id)
              const status = record?.status ?? "Not Started"
              const isSelected = activeQuestion?.id === q.id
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-[11px]">
                        {q.topic}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        {q.difficulty}
                      </Badge>
                    </div>
                    <PracticeStatusBadge status={status} />
                  </div>
                  <p className="text-sm font-medium text-foreground leading-snug">
                    {q.question}
                  </p>
                </button>
              )
            })
          ) : (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No questions match the current topic or status filter.
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          {activeQuestion ? (
            <QuestionPracticeEditor
              key={`${activeQuestion.id}-${
                practiceByQuestionId.get(activeQuestion.id)?.updatedAt ?? "new"
              }`}
              question={activeQuestion}
              existingRecord={practiceByQuestionId.get(activeQuestion.id)}
              isSaving={isSaving}
              onSave={onSavePractice}
              onToggleBookmark={onToggleBookmark}
            />
          ) : (
            <Card className="border-dashed">
              <CardContent className="p-10 text-center text-sm text-muted-foreground">
                Select a question to write your answer and mark practice status.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function PracticeStatusBadge({ status }: { status: PracticeStatus }) {
  if (status === "Practiced") {
    return (
      <Badge variant="outline" className="border-success/30 bg-success/10 text-success text-[11px]">
        Practiced
      </Badge>
    )
  }
  if (status === "Needs Improvement") {
    return (
      <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning text-[11px]">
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

function QuestionPracticeEditor({
  question,
  existingRecord,
  isSaving,
  onSave,
  onToggleBookmark,
}: {
  question: InterviewPrepQuestion
  existingRecord?: QuestionPracticeRecord
  isSaving: boolean
  onSave: (
    questionId: string,
    answer: string,
    status: PracticeStatus
  ) => Promise<boolean>
  onToggleBookmark?: (questionId: string, nextBookmarked: boolean) => Promise<void>
}) {
  const [answer, setAnswer] = React.useState(existingRecord?.answer ?? "")
  const [status, setStatus] = React.useState<PracticeStatus>(
    existingRecord?.status ?? "Not Started"
  )
  const [showSample, setShowSample] = React.useState(false)

  const handleSave = async (nextStatus: PracticeStatus) => {
    setStatus(nextStatus)
    await onSave(question.id, answer, nextStatus)
  }

  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{question.section}</Badge>
            <Badge variant="outline">{question.topic}</Badge>
            <Badge variant="outline">{question.difficulty}</Badge>
          </div>
          <div className="flex items-center gap-2">
            {onToggleBookmark && (
              <Button
                type="button"
                variant={existingRecord?.bookmarked ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  void onToggleBookmark(question.id, !existingRecord?.bookmarked)
                }
              >
                {existingRecord?.bookmarked ? (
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
            <PracticeStatusBadge status={status} />
          </div>
        </div>
        <CardTitle className="text-lg sm:text-xl leading-snug">
          {question.question}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Preparation Tips */}
        {question.tips.length > 0 && (
          <div className="rounded-xl border border-border/70 bg-secondary/30 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-warning" />
              Key Talking Points
            </p>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {question.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {question.sampleAnswer && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowSample((prev) => !prev)}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {showSample ? "Hide sample answer" : "View sample answer"}
            </button>
            {showSample && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground leading-relaxed">
                {question.sampleAnswer}
              </div>
            )}
          </div>
        )}

        {/* Answer Editor */}
        <div className="space-y-2">
          <label
            htmlFor={`answer-${question.id}`}
            className="text-sm font-medium text-foreground block"
          >
            Your Answer Draft
          </label>
          <textarea
            id={`answer-${question.id}`}
            rows={6}
            placeholder="Write your structured answer here (e.g., Situation, Task, Action, Result or key technical points)..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={status === "Practiced" ? "default" : "outline"}
              size="sm"
              disabled={isSaving}
              onClick={() => handleSave("Practiced")}
              className={cn(
                status !== "Practiced" &&
                  "border-success/30 text-success hover:bg-success/10 hover:text-success"
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Practiced
            </Button>

            <Button
              type="button"
              variant={status === "Needs Improvement" ? "default" : "outline"}
              size="sm"
              disabled={isSaving}
              onClick={() => handleSave("Needs Improvement")}
              className={cn(
                status !== "Needs Improvement" &&
                  "border-warning/30 text-warning hover:bg-warning/10 hover:text-warning"
              )}
            >
              <AlertTriangle className="h-4 w-4" />
              Needs Improvement
            </Button>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={() => handleSave(status)}
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving..." : "Save Answer"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
