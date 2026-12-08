"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { AddApplicationModal } from "@/features/applications/components/AddApplicationModal"
import { ApplicationCard } from "@/features/applications/components/ApplicationCard"
import { ApplicationDetailModal } from "@/features/applications/components/ApplicationDetailModal"
import { APPLICATION_STATUS_STYLES } from "@/features/applications/components/statusStyles"
import { useApplicationTracker } from "@/features/applications/hooks/useApplicationTracker"
import type { ApplicationSortOption } from "@/features/applications/services/applicationTrackerService"
import type { ApplicationStatus } from "@/features/applications/types/application"
import {
  ALL_APPLICATION_STATUSES,
  OUTCOME_STATUSES,
  PIPELINE_STATUSES,
} from "@/features/applications/utils/applicationCalculations"
import type { EmploymentType, WorkMode } from "@/features/jobs/types/job"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Kanban,
  List,
  Plus,
  RotateCcw,
  Search,
  Trophy,
  Video,
  X,
  XCircle,
} from "lucide-react"

export function ApplicationTrackerPage() {
  const {
    jobs,
    trackedItems,
    filteredItems,
    groupedByStatus,
    metrics,
    filters,
    activeFilterCount,
    viewMode,
    selectedItem,
    appliedJobIds,
    isLoading,
    isSaving,
    error,
    setViewMode,
    setSelectedApplicationId,
    updateFilter,
    clearFilters,
    refreshWorkspace,
    quickUpdateStatus,
    saveApplicationDetails,
    deleteApplication,
    createManualApplication,
  } = useApplicationTracker()

  const [addModalOpen, setAddModalOpen] = React.useState(false)

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Application Tracker
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Track your placement pipeline, interview rounds, and notes across every opportunity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <Link href="/jobs" className="flex-1 sm:flex-initial">
            <Button type="button" variant="outline" className="w-full sm:w-auto">
              <Briefcase className="h-4 w-4" />
              Browse Jobs
            </Button>
          </Link>
          <Button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="flex-1 sm:flex-initial"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </Button>
        </div>
      </div>

      {/* Overview Stats (all calculated from actual records) */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatTile
            label="Total Applications"
            value={metrics.total}
            sublabel={`Offer rate: ${metrics.offerRate}%`}
            icon={<FileText className="h-4 w-4 text-primary" />}
          />
          <StatTile
            label="Applied"
            value={metrics.byStatus.Applied}
            sublabel="Initial stage"
            icon={<CheckCircle2 className="h-4 w-4 text-info" />}
          />
          <StatTile
            label="Under Review"
            value={metrics.byStatus["Under Review"]}
            sublabel="Screening"
            icon={<Clock className="h-4 w-4 text-warning" />}
          />
          <StatTile
            label="Interviews"
            value={metrics.interviews}
            sublabel="Active rounds"
            icon={<Video className="h-4 w-4 text-primary" />}
          />
          <StatTile
            label="Offers"
            value={metrics.byStatus.Offer}
            sublabel="Selected"
            icon={<Trophy className="h-4 w-4 text-success" />}
          />
          <StatTile
            label="Rejected"
            value={metrics.byStatus.Rejected}
            sublabel={`Rejection rate: ${metrics.rejectionRate}%`}
            icon={<XCircle className="h-4 w-4 text-error" />}
          />
        </div>
        <p className="text-[11px] text-muted-foreground">
          Offer and rejection rates exclude Withdrawn applications ({metrics.byStatus.Withdrawn}{" "}
          withdrawn) • {metrics.recentCount} applied in the last 7 days.
        </p>
      </div>

      {/* Search, Filters, Sort & View Switcher */}
      <div className="rounded-xl border border-border bg-card p-3 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search applications by job title or company"
              placeholder="Search by job title or company..."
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

          {/* Pipeline / List View Switcher */}
          <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-1 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode("pipeline")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "pipeline"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Kanban className="h-3.5 w-3.5" />
              Pipeline View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
              List View
            </button>
          </div>
        </div>

        {/* Filter Selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) =>
              updateFilter("status", e.target.value as "All" | ApplicationStatus)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="All">All Statuses</option>
            {ALL_APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by job type"
            value={filters.employmentType}
            onChange={(e) =>
              updateFilter(
                "employmentType",
                e.target.value as "All" | EmploymentType
              )
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="All">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Internship">Internship</option>
          </select>

          <select
            aria-label="Filter by work mode"
            value={filters.workMode}
            onChange={(e) =>
              updateFilter("workMode", e.target.value as "All" | WorkMode)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="All">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>

          <select
            aria-label="Sort applications"
            value={filters.sortBy}
            onChange={(e) =>
              updateFilter("sortBy", e.target.value as ApplicationSortOption)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="recently_updated">Sort: Recently Updated</option>
          </select>
        </div>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground">
              Showing {filteredItems.length} of {trackedItems.length} applications
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-7 px-2 text-xs text-primary"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Clear Filters ({activeFilterCount})
            </Button>
          </div>
        )}
      </div>

      {/* Main Content */}
      {error ? (
        <Card className="border-error/30 bg-error/5">
          <CardContent className="p-8 text-center space-y-3">
            <p className="font-semibold text-error">Unable to load applications</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" variant="outline" onClick={refreshWorkspace}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : trackedItems.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 px-6 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <FileText className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold font-heading">
                No applications tracked yet
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Apply to opportunities on Jobs & Internships or add an application from
                the catalog to start tracking your placement pipeline.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/jobs">
                <Button type="button">
                  <Briefcase className="h-4 w-4" />
                  Explore Jobs & Internships
                </Button>
              </Link>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddModalOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Add Application
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-14 px-6 text-center space-y-3">
            <Search className="h-10 w-10 text-muted-foreground/50 mx-auto" />
            <h2 className="text-lg font-semibold">No matching applications</h2>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search query or clearing active filters.
            </p>
            <Button type="button" variant="outline" onClick={clearFilters}>
              <RotateCcw className="h-4 w-4" />
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === "list" ? (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <ApplicationCard
              key={item.application.id}
              item={item}
              layout="list"
              isSaving={isSaving}
              onSelect={setSelectedApplicationId}
              onQuickStatusChange={quickUpdateStatus}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active 4-Stage Pipeline: Applied -> Under Review -> Interview -> Offer */}
          <div className="space-y-3">
            <div className="hidden xl:flex items-center gap-2 text-xs font-medium text-muted-foreground px-1">
              <span>Pipeline Progression:</span>
              {PIPELINE_STATUSES.map((stage, idx) => (
                <React.Fragment key={stage}>
                  <span className="text-foreground font-semibold">{stage}</span>
                  {idx < PIPELINE_STATUSES.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-primary" />
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
              {PIPELINE_STATUSES.map((status) => (
                <PipelineColumn
                  key={status}
                  status={status}
                  items={groupedByStatus[status]}
                  isSaving={isSaving}
                  onSelect={setSelectedApplicationId}
                  onQuickStatusChange={quickUpdateStatus}
                />
              ))}
            </div>
          </div>

          {/* Outcome Stages: Rejected & Withdrawn */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {OUTCOME_STATUSES.map((status) => (
              <PipelineColumn
                key={status}
                status={status}
                items={groupedByStatus[status]}
                isSaving={isSaving}
                onSelect={setSelectedApplicationId}
                onQuickStatusChange={quickUpdateStatus}
              />
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedItem && (
        <ApplicationDetailModal
          key={`${selectedItem.application.id}-${selectedItem.application.lastUpdatedAt}`}
          item={selectedItem}
          isSaving={isSaving}
          onClose={() => setSelectedApplicationId(null)}
          onSave={saveApplicationDetails}
          onDelete={deleteApplication}
        />
      )}

      {addModalOpen && (
        <AddApplicationModal
          key="add-application-modal"
          open={addModalOpen}
          jobs={jobs}
          appliedJobIds={appliedJobIds}
          isSaving={isSaving}
          onClose={() => setAddModalOpen(false)}
          onCreate={createManualApplication}
        />
      )}
    </div>
  )
}

function StatTile({
  label,
  value,
  sublabel,
  icon,
}: {
  label: string
  value: number
  sublabel: string
  icon: React.ReactNode
}) {
  return (
    <Card className="border-border/80 bg-card/70 shadow-sm">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span className="truncate">{label}</span>
          <span className="shrink-0">{icon}</span>
        </div>
        <p className="text-2xl font-bold font-heading text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground truncate">{sublabel}</p>
      </CardContent>
    </Card>
  )
}

function PipelineColumn({
  status,
  items,
  isSaving,
  onSelect,
  onQuickStatusChange,
}: {
  status: ApplicationStatus
  items: ReturnType<typeof useApplicationTracker>["filteredItems"]
  isSaving: boolean
  onSelect: (applicationId: string) => void
  onQuickStatusChange: (applicationId: string, status: ApplicationStatus) => void
}) {
  const presentation = APPLICATION_STATUS_STYLES[status]

  return (
    <section
      aria-label={`${status} stage`}
      className={cn(
        "rounded-xl border border-border border-t-4 bg-secondary/25 p-3.5 space-y-3 min-w-0",
        presentation.borderAccentClass
      )}
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", presentation.dotClass)} />
          <h2 className="font-heading text-sm font-semibold text-foreground truncate">
            {status}
          </h2>
        </div>
        <Badge variant="outline" className={cn("text-xs px-2 py-0", presentation.badgeClass)}>
          {items.length}
        </Badge>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => (
            <ApplicationCard
              key={item.application.id}
              item={item}
              layout="pipeline"
              isSaving={isSaving}
              onSelect={onSelect}
              onQuickStatusChange={onQuickStatusChange}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border/80 py-6 px-3 text-center text-xs text-muted-foreground">
          No applications in {status}
        </div>
      )}
    </section>
  )
}
