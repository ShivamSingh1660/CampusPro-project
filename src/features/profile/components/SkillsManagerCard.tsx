"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  ProfileSkill,
  SkillCategory,
  SkillProficiency,
} from "@/features/profile/types/profile"
import { cn } from "@/lib/utils"
import { Code2, Plus, Target, Trash2 } from "lucide-react"

interface SkillsManagerCardProps {
  skills: ProfileSkill[]
  onAddSkill: (
    name: string,
    category: SkillCategory,
    proficiency: SkillProficiency
  ) => boolean
  onUpdateSkill: (skillId: string, patch: Partial<ProfileSkill>) => void
  onRemoveSkill: (skillId: string) => void
}

const CATEGORIES: SkillCategory[] = [
  "Technical",
  "Language",
  "Framework & Tool",
  "Soft Skill",
]
const PROFICIENCIES: SkillProficiency[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
]

export function SkillsManagerCard({
  skills,
  onAddSkill,
  onUpdateSkill,
  onRemoveSkill,
}: SkillsManagerCardProps) {
  const [name, setName] = React.useState("")
  const [category, setCategory] = React.useState<SkillCategory>("Technical")
  const [proficiency, setProficiency] =
    React.useState<SkillProficiency>("Intermediate")

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const added = onAddSkill(name, category, proficiency)
    if (added) {
      setName("")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          Skills & Proficiency
        </CardTitle>
        <CardDescription>
          Manage your technical skills, programming languages, frameworks/tools, and soft
          skills. Used for Jobs matching and Resume sync.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Add Skill Form */}
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end rounded-xl border border-border/70 bg-secondary/30 p-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-skill-name">Skill Name</Label>
            <Input
              id="new-skill-name"
              placeholder="e.g. TypeScript, SQL, Figma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-skill-category">Category</Label>
            <select
              id="new-skill-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-skill-proficiency">Proficiency</Label>
            <select
              id="new-skill-proficiency"
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value as SkillProficiency)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {PROFICIENCIES.map((prof) => (
                <option key={prof} value={prof}>
                  {prof}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4" />
            Add Skill
          </Button>
        </form>

        {/* Skills List */}
        {skills.length > 0 ? (
          <div className="space-y-2.5">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-medium text-sm text-foreground">
                    {skill.name}
                  </span>
                  <Badge variant="secondary" className="text-[11px]">
                    {skill.category}
                  </Badge>
                  {skill.wantToImprove && (
                    <Badge
                      variant="outline"
                      className="border-warning/40 bg-warning/10 text-warning text-[11px]"
                    >
                      Focus to improve
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Category for ${skill.name}`}
                    value={skill.category}
                    onChange={(e) =>
                      onUpdateSkill(skill.id, {
                        category: e.target.value as SkillCategory,
                      })
                    }
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Proficiency for ${skill.name}`}
                    value={skill.proficiency}
                    onChange={(e) =>
                      onUpdateSkill(skill.id, {
                        proficiency: e.target.value as SkillProficiency,
                      })
                    }
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                  >
                    {PROFICIENCIES.map((prof) => (
                      <option key={prof} value={prof}>
                        {prof}
                      </option>
                    ))}
                  </select>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onUpdateSkill(skill.id, {
                        wantToImprove: !skill.wantToImprove,
                      })
                    }
                    className={cn(
                      "h-8 px-2.5 text-xs",
                      skill.wantToImprove &&
                        "border-warning/40 bg-warning/10 text-warning"
                    )}
                  >
                    <Target className="h-3.5 w-3.5" />
                    {skill.wantToImprove ? "Improving" : "Mark to Improve"}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${skill.name}`}
                    onClick={() => onRemoveSkill(skill.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
            No skills added yet. Add at least 3 skills above to improve job matching.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
