"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { PreparationAlignmentSummary } from "@/features/profile/services/preparationAlignmentService"
import { ArrowRight, BookOpen, FileBadge2, Target } from "lucide-react"

interface PreparationAlignmentCardProps {
  alignment: PreparationAlignmentSummary | null
}

export function PreparationAlignmentCard({
  alignment,
}: PreparationAlignmentCardProps) {
  if (!alignment) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Preparation & Resume Alignment
            </CardTitle>
            <CardDescription>
              Maps your selected skills to existing CampusPro preparation tracks and
              interview practice records.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/resume">
              <Button type="button" variant="outline" size="sm">
                <FileBadge2 className="h-4 w-4" />
                Open Resume Builder
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Real Interview Practice Progress Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border border-border/70 bg-secondary/30 p-3">
            <p className="text-xs text-muted-foreground">Skills Marked to Improve</p>
            <p className="text-xl font-bold font-heading text-foreground mt-0.5">
              {alignment.skillsToImproveCount}
            </p>
          </div>
          <div className="rounded-lg border border-border/70 bg-secondary/30 p-3">
            <p className="text-xs text-muted-foreground">Interview Questions Practiced</p>
            <p className="text-xl font-bold font-heading text-foreground mt-0.5">
              {alignment.interviewPracticedCount}/{alignment.totalInterviewQuestions}
            </p>
          </div>
          <div className="rounded-lg border border-border/70 bg-secondary/30 p-3">
            <p className="text-xs text-muted-foreground">Questions Needing Work</p>
            <p className="text-xl font-bold font-heading text-foreground mt-0.5">
              {alignment.interviewNeedsImprovementCount}
            </p>
          </div>
        </div>

        {/* Skill -> Module Mapping */}
        {alignment.alignments.length > 0 ? (
          <div className="space-y-2.5">
            {alignment.alignments.map(({ skill, relatedModules }) => (
              <div
                key={skill.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/60 p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {skill.name}
                  </span>
                  <Badge variant="outline" className="text-[11px]">
                    {skill.proficiency}
                  </Badge>
                  {skill.wantToImprove && (
                    <Badge
                      variant="outline"
                      className="border-warning/40 bg-warning/10 text-warning text-[11px] gap-1"
                    >
                      <Target className="h-3 w-3" />
                      Target to improve
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {relatedModules.length > 0 ? (
                    relatedModules.map((mod) => (
                      <Link key={`${skill.id}-${mod.moduleName}`} href={mod.href}>
                        <Badge
                          variant="secondary"
                          className="hover:bg-primary hover:text-primary-foreground transition-colors gap-1 cursor-pointer"
                        >
                          {mod.moduleName}: {mod.detail}
                          <ArrowRight className="h-3 w-3" />
                        </Badge>
                      </Link>
                    ))
                  ) : (
                    <Link href="/preparation">
                      <Badge variant="outline" className="text-xs hover:bg-secondary">
                        Explore Preparation Hub
                      </Badge>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Add skills above to see matching coding, core CS, and interview preparation
            tracks.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
