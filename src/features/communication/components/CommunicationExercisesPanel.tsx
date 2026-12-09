"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type {
  CommunicationExerciseDefinition,
  CommunicationExerciseRecord,
} from "@/features/communication/types/communication"
import { formatRelativeDate } from "@/shared/utils/formatters"
import { CheckCircle2, Clock, Lightbulb, RotateCcw, Save } from "lucide-react"

interface CommunicationExercisesPanelProps {
  exercises: CommunicationExerciseDefinition[]
  records: CommunicationExerciseRecord[]
  isSaving: boolean
  onSaveExercise: (
    exerciseId: string,
    responseDraft: string,
    completed: boolean
  ) => Promise<boolean>
}

export function CommunicationExercisesPanel({
  exercises,
  records,
  isSaving,
  onSaveExercise,
}: CommunicationExercisesPanelProps) {
  const recordByExerciseId = React.useMemo(
    () => new Map(records.map((rec) => [rec.exerciseId, rec])),
    [records]
  )

  return (
    <div className="space-y-4">
      <Card className="border-border/80 bg-card/70">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Structured Written &amp; Clarity Exercises
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Prepare crisp explanations in plain language, save your response drafts,
              and track completion.
            </p>
          </div>
          <Badge variant="secondary" className="self-start sm:self-center">
            {records.filter((r) => r.completed).length}/{exercises.length} Completed
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {exercises.map((exercise) => {
          const rec = recordByExerciseId.get(exercise.id)
          return (
            <ExerciseCard
              key={`${exercise.id}::${rec?.updatedAt ?? "none"}`}
              exercise={exercise}
              record={rec}
              isSaving={isSaving}
              onSaveExercise={onSaveExercise}
            />
          )
        })}
      </div>
    </div>
  )
}

function ExerciseCard({
  exercise,
  record,
  isSaving,
  onSaveExercise,
}: {
  exercise: CommunicationExerciseDefinition
  record?: CommunicationExerciseRecord
  isSaving: boolean
  onSaveExercise: (
    exerciseId: string,
    responseDraft: string,
    completed: boolean
  ) => Promise<boolean>
}) {
  const [draft, setDraft] = React.useState(record?.responseDraft ?? "")
  const completed = record?.completed ?? false
  const wordCount = React.useMemo(
    () => (draft.trim() ? draft.trim().split(/\s+/).filter(Boolean).length : 0),
    [draft]
  )

  return (
    <Card className="border-border/80 bg-card/85 flex flex-col">
      <CardHeader className="pb-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" className="text-[11px] gap-1">
            <Clock className="h-3 w-3" />
            {exercise.targetDurationLabel}
          </Badge>
          {completed ? (
            <Badge variant="success" className="text-[11px] gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[11px] text-muted-foreground">
              {draft.trim() ? "Draft in progress" : "Not Started"}
            </Badge>
          )}
        </div>
        <CardTitle className="text-base font-heading">{exercise.title}</CardTitle>
        <CardDescription className="text-xs leading-relaxed">
          {exercise.prompt}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3.5 flex-1 flex flex-col">
        <div className="rounded-lg border border-border/70 bg-secondary/25 p-3 space-y-1">
          <p className="text-[11px] font-semibold text-foreground flex items-center gap-1">
            <Lightbulb className="h-3 w-3 text-primary" />
            Guidance
          </p>
          <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-muted-foreground">
            {exercise.guidance.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor={`ex_${exercise.id}`}
              className="font-medium text-foreground"
            >
              Your Prepared Response
            </label>
            <span className="text-muted-foreground">{wordCount} words</span>
          </div>
          <textarea
            id={`ex_${exercise.id}`}
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write out your response cleanly before rehearsing it aloud..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-muted-foreground">
            {record?.updatedAt
              ? `Saved ${formatRelativeDate(record.updatedAt)}`
              : "Not saved yet"}
          </span>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => void onSaveExercise(exercise.id, draft, completed)}
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </Button>
            <Button
              type="button"
              variant={completed ? "outline" : "default"}
              size="sm"
              disabled={isSaving}
              onClick={() =>
                void onSaveExercise(exercise.id, draft, !completed)
              }
            >
              {completed ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Mark Incomplete
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Completed
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
