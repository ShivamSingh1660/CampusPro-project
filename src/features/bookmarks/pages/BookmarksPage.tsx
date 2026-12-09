"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useBookmarksWorkspace } from "@/features/bookmarks/hooks/useBookmarksWorkspace"
import type {
  BookmarkCategory,
  BookmarkCategoryFilter,
  BookmarkSortOption,
} from "@/features/bookmarks/types/bookmark"
import { cn } from "@/lib/utils"
import { formatCalendarDate, formatRelativeDate } from "@/shared/utils/formatters"
import {
  Bookmark,
  BookOpen,
  Briefcase,
  Building2,
  Code2,
  ExternalLink,
  Search,
  Trash2,
  Users,
} from "lucide-react"

const CATEGORY_TABS: Array<{
  id: BookmarkCategoryFilter
  label: string
  emptyTitle: string
  emptyDetail: string
  emptyHref: string
  emptyAction: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  {
    id: "all",
    label: "All Saved",
    emptyTitle: "No saved items yet",
    emptyDetail:
      "Bookmark opportunities, companies, study topics, interview questions, or coding problems across CampusPro to access them quickly here.",
    emptyHref: "/jobs",
    emptyAction: "Explore Jobs",
    icon: Bookmark,
  },
  {
    id: "job",
    label: "Jobs",
    emptyTitle: "No saved jobs yet",
    emptyDetail:
      "Save interesting roles in Jobs & Internships and they will appear here automatically.",
    emptyHref: "/jobs",
    emptyAction: "Browse Jobs",
    icon: Briefcase,
  },
  {
    id: "company",
    label: "Companies",
    emptyTitle: "No saved companies yet",
    emptyDetail:
      "Bookmark target companies in Company Preparation to track their skills, checklists, and roles.",
    emptyHref: "/companies",
    emptyAction: "Explore Companies",
    icon: Building2,
  },
  {
    id: "preparation",
    label: "Preparation",
    emptyTitle: "No saved preparation topics yet",
    emptyDetail:
      "Bookmark topics in Preparation Hub while studying to keep your high-priority concepts handy.",
    emptyHref: "/preparation",
    emptyAction: "Open Preparation Hub",
    icon: BookOpen,
  },
  {
    id: "interview",
    label: "Interview Questions",
    emptyTitle: "No saved interview questions yet",
    emptyDetail:
      "Bookmark questions in Interview Hub or HR & Communication Studio to revisit and rehearse them quickly.",
    emptyHref: "/interviews",
    emptyAction: "Open Interview Hub",
    icon: Users,
  },
  {
    id: "coding",
    label: "Coding Problems",
    emptyTitle: "No saved coding problems yet",
    emptyDetail:
      "Use the bookmark icon in Coding Practice to save DSA problems for targeted revision.",
    emptyHref: "/coding",
    emptyAction: "Open Coding Practice",
    icon: Code2,
  },
]

const CATEGORY_META: Record<
  BookmarkCategory,
  {
    label: string
    badgeClass: string
    icon: React.ComponentType<{ className?: string }>
  }
> = {
  job: {
    label: "Job",
    badgeClass: "border-info/40 bg-info/10 text-info",
    icon: Briefcase,
  },
  company: {
    label: "Company",
    badgeClass: "border-primary/40 bg-primary/10 text-primary",
    icon: Building2,
  },
  preparation: {
    label: "Prep Topic",
    badgeClass: "border-success/40 bg-success/10 text-success",
    icon: BookOpen,
  },
  interview: {
    label: "Interview Q",
    badgeClass: "border-warning/40 bg-warning/10 text-warning",
    icon: Users,
  },
  coding: {
    label: "Coding Problem",
    badgeClass: "border-border bg-secondary text-foreground",
    icon: Code2,
  },
}

export function BookmarksPage() {
  const {
    items,
    summary,
    category,
    search,
    sortBy,
    isLoading,
    isUpdating,
    error,
    setCategory,
    setSearch,
    setSortBy,
    removeBookmark,
    refresh,
  } = useBookmarksWorkspace()

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Bookmarks</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const getTabCount = (tabId: BookmarkCategoryFilter) => {
    if (tabId === "all") return summary.totalSaved
    return summary.countsByCategory[tabId]
  }

  const activeTabMeta =
    CATEGORY_TABS.find((t) => t.id === category) ?? CATEGORY_TABS[0]

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <Bookmark className="h-3.5 w-3.5" />
            Centralized Bookmarks &amp; Saved Items
          </div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            Saved Bookmarks
          </h1>
          <p className="text-muted-foreground mt-1">
            Aggregated directly from Jobs, Companies, Preparation Hub, Interviews, and
            Coding Practice with instant two-way sync.
          </p>
        </div>

        <Badge variant="secondary" className="self-start md:self-auto text-sm px-3 py-1">
          {summary.totalSaved} Total Saved
        </Badge>
      </div>

      {/* Category Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon
          const count = getTabCount(tab.id)
          const isActive = category === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={cn(
                "rounded-xl border p-3.5 text-left transition-all cursor-pointer space-y-1",
                isActive
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border/80 bg-card/75 hover:border-primary/40"
              )}
            >
              <div className="flex items-center justify-between gap-1 text-xs font-medium text-muted-foreground">
                <span className="truncate">{tab.label}</span>
                <Icon className={cn("h-3.5 w-3.5 shrink-0", isActive && "text-primary")} />
              </div>
              <p className="text-xl font-bold font-heading text-foreground">{count}</p>
            </button>
          )
        })}
      </div>

      {/* Search & Sort Controls */}
      <Card className="border-border/80 bg-card/80">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search saved items by title, company, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort saved items"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as BookmarkSortOption)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="recent">Sort: Recently Saved</option>
              <option value="alphabetical">Sort: Alphabetical (A–Z)</option>
            </select>

            {(search || category !== "all") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("")
                  setCategory("all")
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Saved Items Grid */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const meta = CATEGORY_META[item.category]
            const Icon = meta.icon
            return (
              <Card
                key={item.id}
                className="border-border/80 bg-card/85 hover:border-primary/40 transition-colors flex flex-col"
              >
                <CardContent className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={cn(
                          "p-2 rounded-lg border shrink-0 mt-0.5",
                          meta.badgeClass
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] mb-1"
                        >
                          {meta.label}
                        </Badge>
                        <h3 className="font-heading font-semibold text-base text-foreground leading-snug line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.title} bookmark`}
                      disabled={isUpdating}
                      onClick={() => void removeBookmark(item.category, item.sourceId)}
                      className="text-muted-foreground hover:text-error hover:bg-error/10 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {item.metaBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.metaBadges.map((badge) => (
                        <Badge key={badge} variant="secondary" className="text-[11px]">
                          {badge}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-2 mt-auto border-t border-border/60 text-xs">
                    <span className="text-muted-foreground">
                      Saved {formatRelativeDate(item.savedAt)} (
                      {formatCalendarDate(item.savedAt)})
                    </span>

                    <Link href={item.href}>
                      <Button type="button" variant="outline" size="sm">
                        Open Original
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-border/80 bg-card/75">
          <CardContent className="p-10 text-center space-y-3 max-w-md mx-auto">
            <Bookmark className="h-8 w-8 text-muted-foreground mx-auto opacity-60" />
            <h3 className="font-heading text-base font-semibold text-foreground">
              {search ? "No saved items match your search" : activeTabMeta.emptyTitle}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {search
                ? "Try adjusting your search keywords or switching back to All Saved."
                : activeTabMeta.emptyDetail}
            </p>
            <div className="pt-1">
              {search ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSearch("")}
                >
                  Clear Search
                </Button>
              ) : (
                <Link href={activeTabMeta.emptyHref}>
                  <Button type="button" size="sm">
                    {activeTabMeta.emptyAction}
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
