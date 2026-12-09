"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { CommunicationExercisesPanel } from "@/features/communication/components/CommunicationExercisesPanel"
import { HrPracticeWorkspace } from "@/features/communication/components/HrPracticeWorkspace"
import { SelfIntroBuilder } from "@/features/communication/components/SelfIntroBuilder"
import { useCommunicationWorkspace } from "@/features/communication/hooks/useCommunicationWorkspace"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FileText,
  MessageSquareText,
  Mic2,
  UserCheck,
  Users,
} from "lucide-react"

type CommunicationTab = "questions" | "self_intro" | "exercises"

export function CommunicationPracticePage() {
  const {
    questions,
    exercises,
    workspace,
    profile,
    practiceByQuestionId,
    progress,
    isLoading,
    isSaving,
    error,
    saveQuestionPractice,
    saveSelfIntroduction,
    syncSelfIntroToHrQuestion,
    saveExercise,
    toggleQuestionBookmark,
    refresh,
  } = useCommunicationWorkspace()

  const [activeTab, setActiveTab] = React.useState<CommunicationTab>("questions")

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">
            Unable to load HR &amp; Communication Practice
          </p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const tabs: Array<{
    id: CommunicationTab
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge: string
  }> = [
    {
      id: "questions",
      label: "HR & Behavioral Q&A",
      icon: MessageSquareText,
      badge: `${progress.totalPracticedCount}/${progress.totalHrBehavioralQuestions}`,
    },
    {
      id: "self_intro",
      label: "Self Introduction Builder",
      icon: UserCheck,
      badge: `${progress.selfIntroCompletedSections}/${progress.selfIntroTotalSections}`,
    },
    {
      id: "exercises",
      label: "Communication Exercises",
      icon: Mic2,
      badge: `${progress.exercisesCompletedCount}/${progress.exercisesTotal}`,
    },
  ]

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <MessageSquareText className="h-3.5 w-3.5" />
            HR &amp; Communication Practice
          </div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            HR &amp; Communication Studio
          </h1>
          <p className="text-muted-foreground mt-1">
            Practice HR and behavioral interview questions, structure your
            self-introduction, and sharpen clear technical communication.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/interviews">
            <Button type="button" variant="outline" size="sm">
              <Users className="h-4 w-4" />
              Interview Hub
            </Button>
          </Link>
          <Link href="/analytics">
            <Button type="button" variant="outline" size="sm">
              <BarChart3 className="h-4 w-4" />
              View Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* Real Practice Progress Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Questions Practiced"
          value={`${progress.totalPracticedCount} / ${progress.totalHrBehavioralQuestions}`}
          detail={`HR ${progress.hrQuestionsPracticedCount}/${progress.hrQuestionsTotal} • Behavioral ${progress.behavioralQuestionsPracticedCount}/${progress.behavioralQuestionsTotal}`}
          icon={<CheckCircle2 className="h-4 w-4 text-success" />}
        />
        <StatCard
          label="Needs Improvement"
          value={String(progress.needsImprovementCount)}
          detail="Flagged for another rehearsal"
          icon={<AlertTriangle className="h-4 w-4 text-warning" />}
        />
        <StatCard
          label="Saved Answers"
          value={String(progress.savedAnswersCount)}
          detail="Written Q&A drafts persisted"
          icon={<FileText className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Exercises Completed"
          value={`${progress.exercisesCompletedCount} / ${progress.exercisesTotal}`}
          detail={`Self-intro: ${progress.selfIntroCompletedSections}/${progress.selfIntroTotalSections} sections`}
          icon={<ClipboardList className="h-4 w-4 text-info" />}
        />
      </div>

      {/* Category-Wise Progress Strip */}
      <Card className="border-border/80 bg-card/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Category-wise Practice Progress</CardTitle>
          <CardDescription>
            Live progress calculated from shared Interview Practice records across all 10
            HR &amp; Behavioral categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {progress.categoryProgress.map((cat) => (
              <div
                key={cat.category}
                className="rounded-lg border border-border/70 bg-secondary/20 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-foreground truncate">
                    {cat.category}
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground shrink-0">
                    {cat.practicedCount}/{cat.totalQuestions}
                  </span>
                </div>
                <Progress
                  value={cat.completionPercent}
                  className="h-1.5 bg-secondary [&>div]:bg-primary"
                />
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{cat.savedAnswersCount} saved</span>
                  {cat.needsImprovementCount > 0 && (
                    <span className="text-warning font-medium">
                      {cat.needsImprovementCount} review
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <Badge
                variant={isActive ? "secondary" : "outline"}
                className="text-[10px] px-1.5 py-0"
              >
                {tab.badge}
              </Badge>
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "questions" && (
        <HrPracticeWorkspace
          questions={questions}
          practiceByQuestionId={practiceByQuestionId}
          isSaving={isSaving}
          onSavePractice={saveQuestionPractice}
          onToggleBookmark={toggleQuestionBookmark}
        />
      )}

      {activeTab === "self_intro" && (
        <SelfIntroBuilder
          savedIntro={workspace.selfIntro}
          profile={profile}
          isSaving={isSaving}
          onSaveIntro={saveSelfIntroduction}
          onSyncToHrQuestion={syncSelfIntroToHrQuestion}
        />
      )}

      {activeTab === "exercises" && (
        <CommunicationExercisesPanel
          exercises={exercises}
          records={workspace.exercises}
          isSaving={isSaving}
          onSaveExercise={saveExercise}
        />
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string
  detail: string
  icon: React.ReactNode
}) {
  return (
    <Card className="border-border/80 bg-card/75 shadow-sm">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          {icon}
        </div>
        <p className="text-2xl font-bold font-heading text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground truncate">{detail}</p>
      </CardContent>
    </Card>
  )
}
