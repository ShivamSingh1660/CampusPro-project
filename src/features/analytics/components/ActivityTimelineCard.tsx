"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ActivityTimelineItem } from "@/features/analytics/types/analytics"
import { formatRelativeDate } from "@/shared/utils/formatters"
import {
  BookOpen,
  Briefcase,
  Clock,
  Code2,
  Target,
  Users,
} from "lucide-react"

interface ActivityTimelineCardProps {
  timeline: ActivityTimelineItem[]
}

const CATEGORY_META: Record<
  ActivityTimelineItem["category"],
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  application: { label: "Application", icon: Briefcase, color: "text-info" },
  interview: { label: "Interview", icon: Users, color: "text-primary" },
  coding: { label: "Coding", icon: Code2, color: "text-success" },
  aptitude: { label: "Aptitude", icon: Target, color: "text-warning" },
  preparation: { label: "Preparation", icon: BookOpen, color: "text-primary" },
}

export function ActivityTimelineCard({ timeline }: ActivityTimelineCardProps) {
  return (
    <Card className="border-border/80 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Recent Activity Timeline
        </CardTitle>
        <CardDescription>
          Real timestamped events from Applications, Interviews, Coding, and Aptitude
        </CardDescription>
      </CardHeader>
      <CardContent>
        {timeline.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-10 px-4 text-center text-sm text-muted-foreground">
            No recorded activity yet. Apply to jobs, update application statuses,
            practice interview questions, or complete coding/aptitude sessions to see your
            real timeline here.
          </div>
        ) : (
          <div className="relative border-l border-border ml-3 space-y-4">
            {timeline.map((event) => {
              const meta = CATEGORY_META[event.category]
              const Icon = meta.icon
              return (
                <div key={event.id} className="relative pl-6">
                  <div className="absolute -left-[13px] top-0.5 p-1 bg-background border border-border rounded-full">
                    <Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <Link
                      href={event.href}
                      className="text-sm font-medium text-foreground hover:text-primary transition-colors truncate"
                    >
                      {event.title}
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className="text-[10px]">
                        {meta.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(event.timestamp)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {event.detail}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
