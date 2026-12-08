"use client"

import * as React from "react"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import type { EmploymentType, WorkMode } from "@/features/jobs/types/job"
import { PreparationAlignmentCard } from "@/features/profile/components/PreparationAlignmentCard"
import { ProfileCompletionCard } from "@/features/profile/components/ProfileCompletionCard"
import { SkillsManagerCard } from "@/features/profile/components/SkillsManagerCard"
import { useProfileWorkspace } from "@/features/profile/hooks/useProfileWorkspace"
import { cn } from "@/lib/utils"
import { createStableId } from "@/shared/utils/formatters"
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Link as LinkIcon,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  UploadCloud,
  User,
  X,
} from "lucide-react"

const WORK_MODES: WorkMode[] = ["Remote", "Hybrid", "On-site"]
const EMPLOYMENT_TYPES: EmploymentType[] = ["Internship", "Full-time"]

export function ProfilePageView() {
  const {
    draft,
    completion,
    prepAlignment,
    validationErrors,
    isDirty,
    isLoading,
    isSaving,
    error,
    reload,
    updatePersonalInfo,
    updateCareerPreferences,
    updateLinks,
    addSkill,
    updateSkill,
    removeSkill,
    saveChanges,
    discardChanges,
  } = useProfileWorkspace()

  const [roleInput, setRoleInput] = React.useState("")
  const [industryInput, setIndustryInput] = React.useState("")
  const [locationInput, setLocationInput] = React.useState("")
  const [confirmingDiscard, setConfirmingDiscard] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const addTag = (
    field: "desiredRoles" | "preferredIndustries" | "preferredLocations",
    raw: string,
    clear: () => void
  ) => {
    if (!draft) return
    const clean = raw.trim()
    if (!clean) return
    const existing = draft.careerPreferences[field]
    if (!existing.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      updateCareerPreferences(field, [...existing, clean])
    }
    clear()
  }

  const removeTag = (
    field: "desiredRoles" | "preferredIndustries" | "preferredLocations",
    value: string
  ) => {
    if (!draft) return
    updateCareerPreferences(
      field,
      draft.careerPreferences[field].filter((item) => item !== value)
    )
  }

  const toggleWorkMode = (mode: WorkMode) => {
    if (!draft) return
    const current = draft.careerPreferences.workModes
    const next = current.includes(mode)
      ? current.filter((m) => m !== mode)
      : [...current, mode]
    updateCareerPreferences("workModes", next)
  }

  const toggleEmploymentType = (type: EmploymentType) => {
    if (!draft) return
    const current = draft.careerPreferences.employmentTypes
    const next = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type]
    updateCareerPreferences("employmentTypes", next)
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updatePersonalInfo("avatarUrl", reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const addOtherLink = () => {
    if (!draft) return
    updateLinks("otherLinks", [
      ...draft.links.otherLinks,
      { id: createStableId("lnk"), label: "", url: "" },
    ])
  }

  const updateOtherLink = (
    id: string,
    field: "label" | "url",
    value: string
  ) => {
    if (!draft) return
    updateLinks(
      "otherLinks",
      draft.links.otherLinks.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    )
  }

  const removeOtherLink = (id: string) => {
    if (!draft) return
    updateLinks(
      "otherLinks",
      draft.links.otherLinks.filter((item) => item.id !== id)
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-12">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !draft || !completion) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Profile</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={reload}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const initials = draft.personalInfo.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "ST"

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-12 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <User className="h-8 w-8 text-primary shrink-0" />
            <h1 className="text-3xl font-bold font-heading tracking-tight">
              Profile & Career Preferences
            </h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg">
            Your single source of truth for Jobs relevance, Resume Builder sync, and
            Dashboard readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <Link href="/jobs" className="flex-1 sm:flex-initial">
            <Button type="button" variant="outline" className="w-full sm:w-auto">
              <Briefcase className="h-4 w-4" />
              Matched Jobs
            </Button>
          </Link>
          <Button
            type="button"
            disabled={!isDirty || isSaving}
            onClick={() => void saveChanges()}
            className="flex-1 sm:flex-initial"
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving..." : isDirty ? "Save Profile" : "Saved"}
          </Button>
        </div>
      </div>

      {/* Unsaved Changes Banner */}
      {isDirty && (
        <div
          role="status"
          className="sticky top-16 z-30 rounded-xl border border-warning/40 bg-surface/95 backdrop-blur-md p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm">
            <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
            <span className="font-medium text-foreground">
              You have unsaved profile changes.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmingDiscard ? (
              <>
                <span className="text-xs text-muted-foreground">Discard edits?</span>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    discardChanges()
                    setConfirmingDiscard(false)
                  }}
                >
                  Confirm Discard
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingDiscard(false)}
                >
                  Keep Editing
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmingDiscard(true)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Discard Changes
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => void saveChanges()}
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Profile Completion Card */}
      <ProfileCompletionCard completion={completion} />

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Personal Information
          </CardTitle>
          <CardDescription>
            Core student identity and academic details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar + Upload */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <Avatar className="h-20 w-20 border-2 border-primary/25 shrink-0">
              {draft.personalInfo.avatarUrl ? (
                <AvatarImage
                  src={draft.personalInfo.avatarUrl}
                  alt={draft.personalInfo.fullName}
                />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-primary font-heading text-xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2 flex-1 w-full">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="h-4 w-4" />
                  Upload Photo
                </Button>
                {draft.personalInfo.avatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => updatePersonalInfo("avatarUrl", "")}
                    className="text-error hover:text-error"
                  >
                    Remove Photo
                  </Button>
                )}
              </div>
              <div className="space-y-1">
                <Label htmlFor="avatarUrl" className="text-xs text-muted-foreground">
                  Or paste an avatar image URL
                </Label>
                <Input
                  id="avatarUrl"
                  placeholder="https://example.com/avatar.jpg"
                  value={
                    draft.personalInfo.avatarUrl.startsWith("data:")
                      ? ""
                      : draft.personalInfo.avatarUrl
                  }
                  onChange={(e) => updatePersonalInfo("avatarUrl", e.target.value)}
                />
                {validationErrors.avatarUrl && (
                  <p className="text-xs text-error">{validationErrors.avatarUrl}</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">
                Full Name <span className="text-error">*</span>
              </Label>
              <Input
                id="fullName"
                value={draft.personalInfo.fullName}
                onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                className={validationErrors.fullName ? "border-error" : ""}
              />
              {validationErrors.fullName && (
                <p className="text-xs text-error">{validationErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="flex items-center gap-2">
                <span>Email</span>
                {draft.personalInfo.emailManagedByAuth && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-normal">
                    <Lock className="h-3 w-3" />
                    Controlled by auth
                  </span>
                )}
              </Label>
              <Input
                id="email"
                type="email"
                readOnly={draft.personalInfo.emailManagedByAuth}
                value={draft.personalInfo.email}
                onChange={(e) => updatePersonalInfo("email", e.target.value)}
                className={cn(
                  draft.personalInfo.emailManagedByAuth &&
                    "bg-secondary/60 text-muted-foreground cursor-not-allowed",
                  validationErrors.email && "border-error"
                )}
              />
              {validationErrors.email && (
                <p className="text-xs text-error">{validationErrors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="+91 98765 43210"
                value={draft.personalInfo.phone}
                onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                className={validationErrors.phone ? "border-error" : ""}
              />
              {validationErrors.phone && (
                <p className="text-xs text-error">{validationErrors.phone}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="college">College / University</Label>
              <Input
                id="college"
                value={draft.personalInfo.college}
                onChange={(e) => updatePersonalInfo("college", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="degree">Degree</Label>
              <Input
                id="degree"
                placeholder="e.g. B.Tech, B.E., MCA"
                value={draft.personalInfo.degree}
                onChange={(e) => updatePersonalInfo("degree", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="branch">Branch / Department</Label>
              <Input
                id="branch"
                placeholder="e.g. Computer Science"
                value={draft.personalInfo.branch}
                onChange={(e) => updatePersonalInfo("branch", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="graduationYear">Graduation Year</Label>
              <Input
                id="graduationYear"
                placeholder="2026"
                value={draft.personalInfo.graduationYear}
                onChange={(e) => updatePersonalInfo("graduationYear", e.target.value)}
                className={validationErrors.graduationYear ? "border-error" : ""}
              />
              {validationErrors.graduationYear && (
                <p className="text-xs text-error">{validationErrors.graduationYear}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="currentSemester">Current Semester</Label>
              <Input
                id="currentSemester"
                placeholder="e.g. 7th Semester"
                value={draft.personalInfo.currentSemester}
                onChange={(e) => updatePersonalInfo("currentSemester", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Career Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Career Preferences
          </CardTitle>
          <CardDescription>
            Directly powers Jobs & Internships relevance scoring and matching.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TagListEditor
            id="desired-roles-input"
            label="Desired Job Roles"
            placeholder="e.g. Frontend Engineer, Full Stack Developer"
            values={draft.careerPreferences.desiredRoles}
            inputValue={roleInput}
            onInputChange={setRoleInput}
            onAdd={() => addTag("desiredRoles", roleInput, () => setRoleInput(""))}
            onRemove={(val) => removeTag("desiredRoles", val)}
          />

          <TagListEditor
            id="preferred-industries-input"
            label="Preferred Industries"
            placeholder="e.g. SaaS, FinTech, HealthTech"
            values={draft.careerPreferences.preferredIndustries}
            inputValue={industryInput}
            onInputChange={setIndustryInput}
            onAdd={() =>
              addTag("preferredIndustries", industryInput, () => setIndustryInput(""))
            }
            onRemove={(val) => removeTag("preferredIndustries", val)}
          />

          <TagListEditor
            id="preferred-locations-input"
            label="Preferred Locations"
            placeholder="e.g. Remote, Bengaluru, Hyderabad"
            values={draft.careerPreferences.preferredLocations}
            inputValue={locationInput}
            onInputChange={setLocationInput}
            onAdd={() =>
              addTag("preferredLocations", locationInput, () => setLocationInput(""))
            }
            onRemove={(val) => removeTag("preferredLocations", val)}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <Label>Preferred Work Modes</Label>
              <div className="flex flex-wrap gap-2">
                {WORK_MODES.map((mode) => {
                  const selected = draft.careerPreferences.workModes.includes(mode)
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleWorkMode(mode)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {mode}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <Label>Employment Type</Label>
              <div className="flex flex-wrap gap-2">
                {EMPLOYMENT_TYPES.map((type) => {
                  const selected =
                    draft.careerPreferences.employmentTypes.includes(type)
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleEmploymentType(type)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {type}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="expectedSalaryMin">
                Expected Min Salary / Stipend ({draft.careerPreferences.currency})
              </Label>
              <Input
                id="expectedSalaryMin"
                type="number"
                min="0"
                placeholder="e.g. 600000"
                value={draft.careerPreferences.expectedSalaryMin}
                onChange={(e) =>
                  updateCareerPreferences("expectedSalaryMin", e.target.value)
                }
                className={validationErrors.expectedSalary ? "border-error" : ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="expectedSalaryMax">
                Expected Max Salary / Stipend ({draft.careerPreferences.currency})
              </Label>
              <Input
                id="expectedSalaryMax"
                type="number"
                min="0"
                placeholder="e.g. 1200000"
                value={draft.careerPreferences.expectedSalaryMax}
                onChange={(e) =>
                  updateCareerPreferences("expectedSalaryMax", e.target.value)
                }
                className={validationErrors.expectedSalary ? "border-error" : ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="availabilityDate">Availability / Joining Date</Label>
              <Input
                id="availabilityDate"
                type="date"
                value={draft.careerPreferences.availabilityDate}
                onChange={(e) =>
                  updateCareerPreferences("availabilityDate", e.target.value)
                }
              />
            </div>
          </div>
          {validationErrors.expectedSalary && (
            <p className="text-xs text-error">{validationErrors.expectedSalary}</p>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <SkillsManagerCard
        skills={draft.skills}
        onAddSkill={addSkill}
        onUpdateSkill={updateSkill}
        onRemoveSkill={removeSkill}
      />

      {/* Preparation & Resume Alignment */}
      <PreparationAlignmentCard alignment={prepAlignment} />

      {/* Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5 text-primary" />
            Profile & Coding Links
          </CardTitle>
          <CardDescription>
            Include full URLs starting with https:// so they work cleanly in Resume
            Builder exports.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="link-github">GitHub</Label>
              <Input
                id="link-github"
                placeholder="https://github.com/username"
                value={draft.links.github}
                onChange={(e) => updateLinks("github", e.target.value)}
                className={validationErrors.github ? "border-error" : ""}
              />
              {validationErrors.github && (
                <p className="text-xs text-error">{validationErrors.github}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-linkedin">LinkedIn</Label>
              <Input
                id="link-linkedin"
                placeholder="https://linkedin.com/in/username"
                value={draft.links.linkedin}
                onChange={(e) => updateLinks("linkedin", e.target.value)}
                className={validationErrors.linkedin ? "border-error" : ""}
              />
              {validationErrors.linkedin && (
                <p className="text-xs text-error">{validationErrors.linkedin}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-portfolio">Portfolio</Label>
              <Input
                id="link-portfolio"
                placeholder="https://yourportfolio.dev"
                value={draft.links.portfolio}
                onChange={(e) => updateLinks("portfolio", e.target.value)}
                className={validationErrors.portfolio ? "border-error" : ""}
              />
              {validationErrors.portfolio && (
                <p className="text-xs text-error">{validationErrors.portfolio}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-leetcode">LeetCode</Label>
              <Input
                id="link-leetcode"
                placeholder="https://leetcode.com/u/username"
                value={draft.links.leetcode}
                onChange={(e) => updateLinks("leetcode", e.target.value)}
                className={validationErrors.leetcode ? "border-error" : ""}
              />
              {validationErrors.leetcode && (
                <p className="text-xs text-error">{validationErrors.leetcode}</p>
              )}
            </div>
          </div>

          {/* Other Links */}
          <div className="space-y-3 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between">
              <Label>Other Relevant Links</Label>
              <Button type="button" variant="outline" size="sm" onClick={addOtherLink}>
                <Plus className="h-3.5 w-3.5" />
                Add Link
              </Button>
            </div>

            {draft.links.otherLinks.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Label (e.g. Codeforces, Kaggle)"
                    value={item.label}
                    onChange={(e) => updateOtherLink(item.id, "label", e.target.value)}
                    className="sm:w-48"
                  />
                  <Input
                    placeholder="https://..."
                    value={item.url}
                    onChange={(e) => updateOtherLink(item.id, "url", e.target.value)}
                    className={cn(
                      "flex-1",
                      validationErrors.otherLinks?.[item.id] && "border-error"
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove link"
                    onClick={() => removeOtherLink(item.id)}
                    className="text-muted-foreground hover:text-error shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {validationErrors.otherLinks?.[item.id] && (
                  <p className="text-xs text-error">
                    {validationErrors.otherLinks[item.id]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Bottom Save Footer */}
          <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-border/60">
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmingDiscard(true)}
              >
                Discard Changes
              </Button>
            )}
            <Button
              type="button"
              disabled={!isDirty || isSaving}
              onClick={() => void saveChanges()}
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : isDirty ? "Save Profile" : "All Changes Saved"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TagListEditor({
  id,
  label,
  placeholder,
  values,
  inputValue,
  onInputChange,
  onAdd,
  onRemove,
}: {
  id: string
  label: string
  placeholder: string
  values: string[]
  inputValue: string
  onInputChange: (val: string) => void
  onAdd: () => void
  onRemove: (val: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              onAdd()
            }
          }}
        />
        <Button type="button" variant="outline" onClick={onAdd} className="shrink-0">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((val) => (
            <Badge
              key={val}
              variant="secondary"
              className="gap-1.5 pl-2.5 pr-1.5 py-1 text-xs"
            >
              <span>{val}</span>
              <button
                type="button"
                aria-label={`Remove ${val}`}
                onClick={() => onRemove(val)}
                className="rounded-full p-0.5 hover:bg-background/70 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
