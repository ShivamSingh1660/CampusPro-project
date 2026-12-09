"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompaniesDirectory } from "@/features/companies/hooks/useCompaniesDirectory"
import type { CompanyPrepStatus } from "@/features/companies/types/company"
import { CompanyAvatar } from "@/features/jobs/components/CompanyAvatar"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Search,
  ShieldCheck,
} from "lucide-react"

export function CompaniesDirectoryPage() {
  const {
    items,
    industries,
    search,
    industry,
    view,
    summary,
    isLoading,
    error,
    setSearch,
    setIndustry,
    setView,
    toggleBookmark,
    refresh,
  } = useCompaniesDirectory()

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Companies Directory</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const filterTabs: Array<{
    id: "all" | "bookmarked" | "preparing" | "applied"
    label: string
    count: number
  }> = [
    { id: "all", label: "All Companies", count: summary.totalCompanies },
    { id: "bookmarked", label: "Saved", count: summary.bookmarkedCount },
    { id: "preparing", label: "In Progress", count: summary.preparingCount },
    { id: "applied", label: "Applied", count: summary.appliedCompaniesCount },
  ]

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <Building2 className="h-3.5 w-3.5" />
            Company Preparation &amp; Placement Resources
          </div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            Target Companies
          </h1>
          <p className="text-muted-foreground mt-1">
            Explore companies from the Jobs catalog, map required skills to your study
            topics, and manage company-specific preparation checklists and notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/jobs">
            <Button type="button" variant="outline" size="sm">
              <Briefcase className="h-4 w-4" />
              Browse Jobs
            </Button>
          </Link>
          <Link href="/applications">
            <Button type="button" variant="outline" size="sm">
              <FileText className="h-4 w-4" />
              Applications
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Catalog Companies"
          value={String(summary.totalCompanies)}
          detail="Derived from active Jobs catalog"
          icon={<Building2 className="h-4 w-4 text-primary" />}
        />
        <MetricCard
          label="Bookmarked"
          value={String(summary.bookmarkedCount)}
          detail="Saved target companies"
          icon={<BookmarkCheck className="h-4 w-4 text-info" />}
        />
        <MetricCard
          label="Preparing For"
          value={String(summary.preparingCount)}
          detail="Active checklist or Ready status"
          icon={<ClipboardCheck className="h-4 w-4 text-warning" />}
        />
        <MetricCard
          label="Applied Companies"
          value={String(summary.appliedCompaniesCount)}
          detail="Synced with Application Tracker"
          icon={<CheckCircle2 className="h-4 w-4 text-success" />}
        />
      </div>

      {/* Search & Filters */}
      <Card className="border-border/80 bg-card/80">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by company name, industry, role, or skill..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>

            <select
              aria-label="Filter by industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:w-64"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind === "All" ? "All Industries" : ind}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    view === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="opacity-80">({tab.count})</span>
                </button>
              ))}
            </div>

            {(search || industry !== "All" || view !== "all") && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("")
                  setIndustry("All")
                  setView("all")
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Directory Grid */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const { company, userPrep, checklistCompletionPercent, applicationsCount } =
              item
            return (
              <Card
                key={company.companyId}
                className="border-border/80 bg-card/85 hover:border-primary/40 transition-colors flex flex-col"
              >
                <CardHeader className="pb-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CompanyAvatar
                        companyName={company.companyName}
                        companyLogo={company.companyLogo}
                        size="md"
                      />
                      <div className="min-w-0">
                        <CardTitle className="text-base font-heading truncate">
                          {company.companyName}
                        </CardTitle>
                        <CardDescription className="text-xs truncate">
                          {company.industry}
                        </CardDescription>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={
                        userPrep.bookmarked
                          ? `Remove ${company.companyName} bookmark`
                          : `Bookmark ${company.companyName}`
                      }
                      onClick={() =>
                        void toggleBookmark(company.companyId, !userPrep.bookmarked)
                      }
                      className={cn(
                        "p-2 rounded-lg border transition-colors cursor-pointer shrink-0",
                        userPrep.bookmarked
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {userPrep.bookmarked ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <ShieldCheck className="h-3 w-3 text-primary" />
                      Catalog Info
                    </Badge>
                    <PrepStatusBadge status={userPrep.status} />
                    {applicationsCount > 0 && (
                      <Badge variant="secondary" className="text-[10px]">
                        {applicationsCount} Applied
                        {item.latestApplicationStatus
                          ? ` • ${item.latestApplicationStatus}`
                          : ""}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 flex-1 flex flex-col">
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {company.about}
                  </p>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Common Roles ({company.activeJobs.length} active)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.commonRoles.slice(0, 2).map((role) => (
                        <Badge key={role} variant="secondary" className="text-[11px]">
                          {role}
                        </Badge>
                      ))}
                      {company.commonRoles.length > 2 && (
                        <Badge variant="outline" className="text-[11px]">
                          +{company.commonRoles.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Required Skills
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {company.requiredSkills.slice(0, 5).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-[10px]">
                          {skill}
                        </Badge>
                      ))}
                      {company.requiredSkills.length > 5 && (
                        <span className="text-[10px] text-muted-foreground px-1 self-center">
                          +{company.requiredSkills.length - 5}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 mt-auto pt-2 border-t border-border/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Prep Checklist</span>
                      <span className="font-semibold text-foreground">
                        {checklistCompletionPercent}%
                      </span>
                    </div>
                    <Progress
                      value={checklistCompletionPercent}
                      className="h-1.5 bg-secondary [&>div]:bg-primary"
                    />
                  </div>

                  <Link href={`/companies/${company.companyId}`} className="block">
                    <Button type="button" className="w-full" size="sm">
                      Open Prep Workspace
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-border/80 bg-card/70">
          <CardContent className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-foreground">
              No companies match your current search or filter criteria.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("")
                setIndustry("All")
                setView("all")
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function MetricCard({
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

function PrepStatusBadge({ status }: { status: CompanyPrepStatus }) {
  if (status === "Ready") {
    return (
      <Badge variant="success" className="text-[10px]">
        Ready
      </Badge>
    )
  }
  if (status === "Preparing") {
    return (
      <Badge variant="warning" className="text-[10px]">
        Preparing
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="text-[10px] text-muted-foreground">
      Not Started
    </Badge>
  )
}
