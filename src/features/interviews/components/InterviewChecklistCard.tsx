"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { INTERVIEW_CHECKLIST_ITEMS } from "@/features/interviews/types/interview"
import { getChecklistCompletionPercent } from "@/features/interviews/utils/interviewCalculations"
import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, ClipboardCheck } from "lucide-react"

interface InterviewChecklistCardProps {
  applicationId: string
  title?: string
  subtitle?: string
  completedKeys: string[]
  onToggleItem: (applicationId: string, itemKey: string) => void
  compact?: boolean
}

export function InterviewChecklistCard({
  applicationId,
  title = "Preparation Checklist",
  subtitle,
  completedKeys,
  onToggleItem,
  compact = false,
}: InterviewChecklistCardProps) {
  const completedSet = React.useMemo(() => new Set(completedKeys), [completedKeys])
  const percent = getChecklistCompletionPercent(completedKeys)

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card/70 space-y-4",
        compact ? "p-4" : "p-5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-heading text-sm sm:text-base font-semibold text-foreground flex items-center gap-2 truncate">
            <ClipboardCheck className="h-4 w-4 text-primary shrink-0" />
            <span className="truncate">{title}</span>
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
        <Badge
          variant={percent === 100 ? "success" : "secondary"}
          className="shrink-0 text-xs"
        >
          {completedKeys.length}/{INTERVIEW_CHECKLIST_ITEMS.length} ({percent}%)
        </Badge>
      </div>

      <Progress value={percent} className="h-2 bg-secondary [&>div]:bg-primary" />

      <div className="space-y-2">
        {INTERVIEW_CHECKLIST_ITEMS.map((item) => {
          const checked = completedSet.has(item.key)
          return (
            <button
              key={item.key}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggleItem(applicationId, item.key)}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                checked
                  ? "border-success/30 bg-success/5 text-muted-foreground"
                  : "border-border bg-background/60 hover:bg-secondary/40 text-foreground"
              )}
            >
              {checked ? (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
              )}
              <span className={cn("flex-1", checked && "line-through")}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
