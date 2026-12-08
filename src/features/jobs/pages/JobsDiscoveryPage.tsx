"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { JobCard } from "@/features/jobs/components/JobCard"
import { JobFiltersPanel } from "@/features/jobs/components/JobFiltersPanel"
import { useJobsWorkspace } from "@/features/jobs/hooks/useJobsWorkspace"
import type { JobSortOption } from "@/features/jobs/types/job"
import {
  ArrowUpDown,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react"

const SORT_OPTIONS: Array<{ value: JobSortOption; label: string }> = [
  { value: "latest", label: "Latest" },
  { value: "relevance", label: "Relevance (Skill Match)" },
  { value: "salary", label: "Salary (Highest First)" },
]

export function JobsDiscoveryPage() {
  const {
    userContext,
    filteredJobs,
    savedJobIdSet,
    applicationsByJobId,
    filters,
    activeFilterCount,
    availableLocations,
    availableSkills,
    metrics,
    isLoading,
    error,
    applyingJobId,
    reload,
    updateFilter,
    toggleSkillFilter,
    clearFilters,
    toggleSave,
    applyToJob,
  } = useJobsWorkspace()

  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false)

  React.useEffect(() => {
    if (!mobileDrawerOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileDrawerOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileDrawerOpen])

  const activeFilterChips = React.useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = []
    if (filters.search.trim()) {
      chips.push({
        id: "search",
        label: `Search: "${filters.search.trim()}"`,
        onRemove: () => updateFilter("search", ""),
      })
    }
    if (filters.employmentType !== "All") {
      chips.push({
        id: "type",
        label: filters.employmentType,
        onRemove: () => updateFilter("employmentType", "All"),
      })
    }
    if (filters.workMode !== "All") {
      chips.push({
        id: "workMode",
        label: filters.workMode,
        onRemove: () => updateFilter("workMode", "All"),
      })
    }
    if (filters.experience !== "All") {
      chips.push({
        id: "experience",
        label: filters.experience,
        onRemove: () => updateFilter("experience", "All"),
      })
    }
    if (filters.location !== "All") {
      chips.push({
        id: "location",
        label: `Location: ${filters.location}`,
        onRemove: () => updateFilter("location", "All"),
      })
    }
    if (filters.salaryRange !== "all") {
      const salaryLabels: Record<string, string> = {
        "stipend-25k-plus": "Stipend ₹25K+/mo",
        "0-6lpa": "Up to ₹6 LPA",
        "6-12lpa": "₹6–12 LPA",
        "12lpa-plus": "₹12+ LPA",
      }
      chips.push({
        id: "salary",
        label: salaryLabels[filters.salaryRange] ?? filters.salaryRange,
        onRemove: () => updateFilter("salaryRange", "all"),
      })
    }
    if (filters.onlySaved) {
      chips.push({
        id: "onlySaved",
        label: "Saved only",
        onRemove: () => updateFilter("onlySaved", false),
      })
    }
    for (const skill of filters.skills) {
      chips.push({
        id: `skill-${skill}`,
        label: `Skill: ${skill}`,
        onRemove: () => toggleSkillFilter(skill),
      })
    }
    return chips
  }, [filters, toggleSkillFilter, updateFilter])

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Jobs & Internships
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Discover opportunities matching your skills and career goals.
          </p>
          {userContext.skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Profile skills:
              </span>
              {userContext.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-primary/10 px-2 py-0.5 text-primary font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Derived Opportunity Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
          <Card className="border-border/80 bg-card/70 shadow-sm">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Total opportunities
              </span>
              <span className="text-2xl font-bold font-heading text-foreground">
                {metrics.totalOpportunities}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {metrics.byEmploymentType["Full-time"]} Full-time •{" "}
                {metrics.byEmploymentType.Internship} Internships
              </span>
            </CardContent>
          </Card>

          <button
            type="button"
            onClick={() => updateFilter("onlySaved", !filters.onlySaved)}
            className="text-left rounded-xl border border-border/80 bg-card/70 shadow-sm hover:border-primary/40 transition-colors p-4 flex flex-col gap-1 cursor-pointer"
          >
            <span className="text-xs font-medium text-muted-foreground flex items-center justify-between gap-2">
              Saved opportunities
              <BookmarkCheck className="h-4 w-4 text-primary" />
            </span>
            <span className="text-2xl font-bold font-heading text-foreground">
              {metrics.savedCount}
            </span>
            <span className="text-[11px] text-primary font-medium">
              {filters.onlySaved ? "Showing saved • Reset" : "Click to view saved"}
            </span>
          </button>

          <Card className="border-border/80 bg-card/70 shadow-sm col-span-2 sm:col-span-1">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground flex items-center justify-between gap-2">
                Applied (local)
                <CheckCircle2 className="h-4 w-4 text-success" />
              </span>
              <span className="text-2xl font-bold font-heading text-foreground">
                {metrics.totalApplications}
              </span>
              <span className="text-[11px] text-muted-foreground">
                Demo tracker records
              </span>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search opportunities"
            placeholder="Search by job title, company, skills, or location..."
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="pl-9 pr-9 bg-background"
          />
          {filters.search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => updateFilter("search", "")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden flex items-center gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="default" className="px-1.5 py-0 text-[10px] h-5">
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          <div className="flex items-center gap-2 flex-1 md:flex-initial">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
            <select
              aria-label="Sort opportunities"
              value={filters.sortBy}
              onChange={(e) =>
                updateFilter("sortBy", e.target.value as JobSortOption)
              }
              className="h-9 w-full md:w-52 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Indicators */}
      {activeFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Active filters:
          </span>
          {activeFilterChips.map((chip) => (
            <Badge
              key={chip.id}
              variant="secondary"
              className="gap-1.5 pl-2.5 pr-1.5 py-1 text-xs"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                aria-label={`Remove ${chip.label} filter`}
                onClick={chip.onRemove}
                className="rounded-full p-0.5 hover:bg-background/70 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 px-2 text-xs text-primary"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Clear Filters
          </Button>
        </div>
      )}

      {/* Main Discovery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filters Sidebar */}
        <aside className="hidden lg:block lg:col-span-1 rounded-xl border border-border bg-card/70 p-5 shadow-sm sticky top-20">
          <JobFiltersPanel
            filters={filters}
            availableLocations={availableLocations}
            availableSkills={availableSkills}
            studentSkills={userContext.skills}
            activeFilterCount={activeFilterCount}
            onUpdateFilter={updateFilter}
            onToggleSkill={toggleSkillFilter}
            onClearFilters={clearFilters}
          />
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-3 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
            <h2 className="text-base sm:text-lg font-semibold font-heading">
              {isLoading
                ? "Loading opportunities..."
                : `${filteredJobs.length} ${
                    filteredJobs.length === 1 ? "Opportunity" : "Opportunities"
                  } Found`}
            </h2>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-primary shrink-0" />
              Demo mode: applications are saved locally for your tracker.
            </span>
          </div>

          {error ? (
            <Card className="border-error/30 bg-error/5">
              <CardContent className="p-8 text-center space-y-3">
                <p className="font-semibold text-error">Failed to load opportunities</p>
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button type="button" variant="outline" onClick={reload}>
                  Try Again
                </Button>
              </CardContent>
            </Card>
          ) : isLoading ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-64 rounded-xl" />
              ))}
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={savedJobIdSet.has(job.id)}
                  application={applicationsByJobId.get(job.id)}
                  studentSkills={userContext.skills}
                  profileMatchCriteria={{
                    skills: userContext.skills,
                    desiredRoles: userContext.desiredRoles,
                    preferredLocations: userContext.preferredLocations,
                    preferredWorkModes: userContext.preferredWorkModes,
                    preferredEmploymentTypes: userContext.preferredEmploymentTypes,
                  }}
                  isApplying={applyingJobId === job.id}
                  onToggleSave={toggleSave}
                  onApply={applyToJob}
                />
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-14 px-6 text-center space-y-3">
                <Search className="h-10 w-10 text-muted-foreground/50 mx-auto" />
                <h3 className="text-lg font-semibold text-foreground">
                  No opportunities match your filters
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Try widening your search query, clearing selected skills, or resetting
                  your active filters.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Job filters"
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
        >
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-border bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-heading text-lg font-semibold">Filter Opportunities</h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close filters"
                onClick={() => setMobileDrawerOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <JobFiltersPanel
                filters={filters}
                availableLocations={availableLocations}
                availableSkills={availableSkills}
                studentSkills={userContext.skills}
                activeFilterCount={activeFilterCount}
                onUpdateFilter={updateFilter}
                onToggleSkill={toggleSkillFilter}
                onClearFilters={clearFilters}
              />
            </div>
            <div className="border-t border-border p-4 flex items-center gap-3 bg-surface">
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="flex-1"
              >
                Clear All
              </Button>
              <Button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex-1"
              >
                Show {filteredJobs.length} Results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
