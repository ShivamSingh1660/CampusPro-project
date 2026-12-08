"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ProfileCompletionSummary } from "@/features/profile/utils/profileCalculations"
import { AlertCircle, CheckCircle2, Circle, Sparkles } from "lucide-react"

interface ProfileCompletionCardProps {
  completion: ProfileCompletionSummary
}

export function ProfileCompletionCard({ completion }: ProfileCompletionCardProps) {
  return (
    <Card className="border-primary/25 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Profile Completion
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">
              Calculated dynamically from your personal info, preferences, skills, and links.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold font-heading text-primary">
              {completion.percentage}%
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <Progress
          value={completion.percentage}
          className="h-2.5 bg-secondary [&>div]:bg-primary"
        />

        {/* Section statuses */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {completion.sectionStatuses.map((section) => (
            <div
              key={section.id}
              className="rounded-lg border border-border/70 bg-secondary/30 p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {section.label}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {section.completedCount}/{section.totalCount} complete
                </p>
              </div>
              {section.completed ? (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
              )}
            </div>
          ))}
        </div>

        {/* Missing important fields & suggestions */}
        {(completion.missingImportantFields.length > 0 ||
          completion.suggestions.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-border/60">
            {completion.missingImportantFields.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 text-warning" />
                  Missing Important Fields
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {completion.missingImportantFields.map((item) => (
                    <Badge
                      key={`${item.section}-${item.field}`}
                      variant="outline"
                      className="border-warning/40 bg-warning/10 text-warning text-xs"
                    >
                      {item.label}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {completion.suggestions.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Suggestions
                </p>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {completion.suggestions.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
