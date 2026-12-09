"use client"

import * as React from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  SELF_INTRO_SAMPLE_STRUCTURE,
  SELF_INTRO_SECTIONS_META,
} from "@/features/communication/data/communicationExercises"
import type {
  SelfIntroductionRecord,
  SelfIntroSections,
} from "@/features/communication/types/communication"
import {
  assembleSelfIntroductionText,
  countCompletedSelfIntroSections,
} from "@/features/communication/utils/communicationCalculations"
import type { UserProfile } from "@/features/profile/types/profile"
import { formatRelativeDate } from "@/shared/utils/formatters"
import { Copy, FileCheck2, Lightbulb, Save, Sparkles } from "lucide-react"

interface SelfIntroBuilderProps {
  savedIntro: SelfIntroductionRecord
  profile: UserProfile | null
  isSaving: boolean
  onSaveIntro: (sections: SelfIntroSections) => Promise<boolean>
  onSyncToHrQuestion: (assembledText: string) => Promise<boolean>
}

export function SelfIntroBuilder({
  savedIntro,
  profile,
  isSaving,
  onSaveIntro,
  onSyncToHrQuestion,
}: SelfIntroBuilderProps) {
  return (
    <SelfIntroBuilderForm
      key={savedIntro.updatedAt}
      savedIntro={savedIntro}
      profile={profile}
      isSaving={isSaving}
      onSaveIntro={onSaveIntro}
      onSyncToHrQuestion={onSyncToHrQuestion}
    />
  )
}

function SelfIntroBuilderForm({
  savedIntro,
  profile,
  isSaving,
  onSaveIntro,
  onSyncToHrQuestion,
}: SelfIntroBuilderProps) {
  const [sections, setSections] = React.useState<SelfIntroSections>(() => ({
    ...savedIntro.sections,
  }))
  const [showSampleStructure, setShowSampleStructure] = React.useState(false)

  const assembled = React.useMemo(
    () => assembleSelfIntroductionText(sections),
    [sections]
  )
  const completedCount = React.useMemo(
    () => countCompletedSelfIntroSections(sections),
    [sections]
  )
  const wordCount = React.useMemo(
    () => (assembled ? assembled.split(/\s+/).filter(Boolean).length : 0),
    [assembled]
  )

  const handlePrefillFromProfile = () => {
    if (!profile) {
      toast.info("Profile details not loaded yet.")
      return
    }
    const { personalInfo, careerPreferences, skills } = profile
    const next = { ...sections }

    if (!next.greetingAndName.trim() && personalInfo.fullName) {
      next.greetingAndName = `Hello, I am ${personalInfo.fullName}.`
    }
    if (
      !next.education.trim() &&
      (personalInfo.degree || personalInfo.branch || personalInfo.college)
    ) {
      const parts = [
        personalInfo.degree,
        personalInfo.branch ? `in ${personalInfo.branch}` : "",
        personalInfo.college ? `at ${personalInfo.college}` : "",
        personalInfo.graduationYear
          ? `(Class of ${personalInfo.graduationYear})`
          : "",
      ]
        .filter(Boolean)
        .join(" ")
      next.education = `I am pursuing ${parts}.`
    }
    if (!next.technicalSkills.trim() && skills.length > 0) {
      const skillNames = skills
        .slice(0, 6)
        .map((s) => s.name)
        .join(", ")
      next.technicalSkills = `My technical toolkit includes ${skillNames}.`
    }
    if (
      !next.careerObjective.trim() &&
      careerPreferences.desiredRoles.length > 0
    ) {
      next.careerObjective = `I am seeking ${careerPreferences.desiredRoles[0]} opportunities where I can build reliable software and grow alongside a collaborative team.`
    }

    setSections(next)
    toast.success("Filled empty sections from your CampusPro Profile", {
      description: "Review, personalize projects and strengths, then click Save.",
    })
  }

  const handleCopy = async () => {
    if (!assembled) {
      toast.error("Write at least one section before copying.")
      return
    }
    try {
      await navigator.clipboard.writeText(assembled)
      toast.success("Self-introduction copied to clipboard")
    } catch {
      toast.error("Clipboard copy unavailable in this browser")
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
      {/* Structured Section Inputs */}
      <Card className="lg:col-span-3 border-border/80 bg-card/85">
        <CardHeader className="pb-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg font-heading">
                Self Introduction Builder
              </CardTitle>
              <CardDescription>
                Build your 60–90 second introduction step-by-step using structured prompts.
              </CardDescription>
            </div>
            <Badge variant="secondary">
              {completedCount}/6 sections filled
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSampleStructure((prev) => !prev)}
            >
              <Lightbulb className="h-3.5 w-3.5 text-primary" />
              {showSampleStructure ? "Hide Sample Structure" : "View Sample Structure"}
            </Button>

            {profile && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrefillFromProfile}
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Fill Empty Fields from Profile
              </Button>
            )}
          </div>

          {showSampleStructure && (
            <div className="rounded-lg border border-primary/25 bg-primary/5 p-3.5 space-y-1.5 mt-2">
              <p className="text-xs font-semibold text-foreground">
                Guided Structure Template (fill in your real details):
              </p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {SELF_INTRO_SAMPLE_STRUCTURE.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {SELF_INTRO_SECTIONS_META.map((meta) => (
            <div key={meta.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`intro_${meta.key}`} className="text-sm font-medium">
                  {meta.label}
                </Label>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  {meta.structureHint}
                </span>
              </div>
              <textarea
                id={`intro_${meta.key}`}
                rows={2}
                value={sections[meta.key]}
                onChange={(e) =>
                  setSections((prev) => ({
                    ...prev,
                    [meta.key]: e.target.value,
                  }))
                }
                placeholder={meta.placeholder}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
            <span className="text-xs text-muted-foreground">
              Last saved {formatRelativeDate(savedIntro.updatedAt)}
            </span>
            <Button
              type="button"
              disabled={isSaving}
              onClick={() => void onSaveIntro(sections)}
            >
              <Save className="h-4 w-4" />
              Save Introduction
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Preview & Actions */}
      <Card className="lg:col-span-2 border-border/80 bg-card/85 sticky top-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-heading">
              Assembled Pitch Preview
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {wordCount} words
            </Badge>
          </div>
          <CardDescription>
            Aim for 120–160 words (~60–90 seconds spoken at an even pace).
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border bg-secondary/25 p-4 min-h-40 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {assembled || (
              <span className="text-muted-foreground">
                Your combined self-introduction will appear here as you fill in the
                sections on the left.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!assembled}
              onClick={() => void handleCopy()}
              className="w-full"
            >
              <Copy className="h-4 w-4" />
              Copy Introduction
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={isSaving || !assembled}
              onClick={() => void onSyncToHrQuestion(assembled)}
              className="w-full"
            >
              <FileCheck2 className="h-4 w-4" />
              Save to &quot;Tell me about yourself.&quot;
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
