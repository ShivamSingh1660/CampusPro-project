"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type {
  EmploymentType,
  ExperienceLevel,
  JobFilterState,
  SalaryFilterOption,
  WorkMode,
} from "@/features/jobs/types/job"
import { cn } from "@/lib/utils"
import { RotateCcw, Sparkles } from "lucide-react"

interface JobFiltersPanelProps {
  filters: JobFilterState
  availableLocations: string[]
  availableSkills: string[]
  studentSkills: string[]
  activeFilterCount: number
  onUpdateFilter: <K extends keyof JobFilterState>(
    key: K,
    value: JobFilterState[K]
  ) => void
  onToggleSkill: (skill: string) => void
  onClearFilters: () => void
  className?: string
}

const EMPLOYMENT_TYPES: Array<"All" | EmploymentType> = [
  "All",
  "Full-time",
  "Internship",
]
const WORK_MODES: Array<"All" | WorkMode> = ["All", "Remote", "Hybrid", "On-site"]
const EXPERIENCE_LEVELS: Array<"All" | ExperienceLevel> = [
  "All",
  "Fresher",
  "0-1 years",
  "1-3 years",
]
const SALARY_OPTIONS: Array<{ value: SalaryFilterOption; label: string }> = [
  { value: "all", label: "Any Compensation" },
  { value: "stipend-25k-plus", label: "Internship: ₹25K+/mo" },
  { value: "0-6lpa", label: "Up to ₹6 LPA" },
  { value: "6-12lpa", label: "₹6 – ₹12 LPA" },
  { value: "12lpa-plus", label: "₹12+ LPA" },
]

export function JobFiltersPanel({
  filters,
  availableLocations,
  availableSkills,
  studentSkills,
  activeFilterCount,
  onUpdateFilter,
  onToggleSkill,
  onClearFilters,
  className,
}: JobFiltersPanelProps) {
  const normalizedStudentSkills = React.useMemo(
    () => new Set(studentSkills.map((s) => s.toLowerCase())),
    [studentSkills]
  )

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Filters
        </h2>
        {activeFilterCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-7 px-2 text-xs text-primary hover:text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>

      {/* Saved Only */}
      <div className="rounded-xl border border-border bg-secondary/30 p-3">
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-sm font-medium text-foreground">Saved opportunities only</span>
          <input
            type="checkbox"
            checked={filters.onlySaved}
            onChange={(e) => onUpdateFilter("onlySaved", e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
          />
        </label>
      </div>

      {/* Employment Type */}
      <FilterGroup title="Opportunity Type">
        <div className="flex flex-wrap gap-2">
          {EMPLOYMENT_TYPES.map((type) => (
            <Badge
              key={type}
              role="button"
              tabIndex={0}
              variant={filters.employmentType === type ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1 text-xs"
              onClick={() => onUpdateFilter("employmentType", type)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onUpdateFilter("employmentType", type)
                }
              }}
            >
              {type === "All" ? "All Types" : type}
            </Badge>
          ))}
        </div>
      </FilterGroup>

      {/* Work Mode */}
      <FilterGroup title="Work Mode">
        <div className="flex flex-wrap gap-2">
          {WORK_MODES.map((mode) => (
            <Badge
              key={mode}
              role="button"
              tabIndex={0}
              variant={filters.workMode === mode ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1 text-xs"
              onClick={() => onUpdateFilter("workMode", mode)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onUpdateFilter("workMode", mode)
                }
              }}
            >
              {mode === "All" ? "All Modes" : mode}
            </Badge>
          ))}
        </div>
      </FilterGroup>

      {/* Experience */}
      <FilterGroup title="Experience">
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_LEVELS.map((exp) => (
            <Badge
              key={exp}
              role="button"
              tabIndex={0}
              variant={filters.experience === exp ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1 text-xs"
              onClick={() => onUpdateFilter("experience", exp)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onUpdateFilter("experience", exp)
                }
              }}
            >
              {exp === "All" ? "Any Level" : exp}
            </Badge>
          ))}
        </div>
      </FilterGroup>

      {/* Location */}
      <FilterGroup title="Location">
        <select
          aria-label="Filter by location"
          value={filters.location}
          onChange={(e) => onUpdateFilter("location", e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="All">All Locations</option>
          {availableLocations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </FilterGroup>

      {/* Salary / Stipend */}
      <FilterGroup title="Salary / Stipend">
        <select
          aria-label="Filter by salary or stipend"
          value={filters.salaryRange}
          onChange={(e) =>
            onUpdateFilter("salaryRange", e.target.value as SalaryFilterOption)
          }
          className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {SALARY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </FilterGroup>

      {/* Skills */}
      <FilterGroup
        title="Skills"
        subtitle={
          studentSkills.length > 0 ? "Highlighted skills match your profile" : undefined
        }
      >
        <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto pr-1">
          {availableSkills.map((skill) => {
            const isSelected = filters.skills.includes(skill)
            const isProfileMatch = normalizedStudentSkills.has(skill.toLowerCase())
            return (
              <button
                key={skill}
                type="button"
                onClick={() => onToggleSkill(skill)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : isProfileMatch
                    ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {isProfileMatch && !isSelected && (
                  <Sparkles className="h-3 w-3 shrink-0" />
                )}
                {skill}
              </button>
            )
          })}
        </div>
      </FilterGroup>
    </div>
  )
}

function FilterGroup({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2.5">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
        {subtitle && (
          <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  )
}
