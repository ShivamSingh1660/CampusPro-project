"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  getPreparationAlignmentForSkills,
  type PreparationAlignmentSummary,
} from "@/features/profile/services/preparationAlignmentService"
import { profileService } from "@/features/profile/services/profileService"
import type {
  ProfileSkill,
  SkillCategory,
  SkillProficiency,
  UserProfile,
} from "@/features/profile/types/profile"
import { calculateProfileCompletion } from "@/features/profile/utils/profileCalculations"
import {
  hasValidationErrors,
  validateUserProfile,
  type ProfileValidationErrors,
} from "@/features/profile/utils/profileValidation"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"
import { createStableId } from "@/shared/utils/formatters"

export function useProfileWorkspace() {
  const [savedProfile, setSavedProfile] = React.useState<UserProfile | null>(null)
  const [draft, setDraft] = React.useState<UserProfile | null>(null)
  const [prepAlignment, setPrepAlignment] =
    React.useState<PreparationAlignmentSummary | null>(null)
  const [validationErrors, setValidationErrors] =
    React.useState<ProfileValidationErrors>({})
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const loadWorkspace = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const loaded = await profileService.getProfile(currentUser.id)
      const alignment = await getPreparationAlignmentForSkills(
        loaded.skills,
        loaded.userId
      )
      setSavedProfile(loaded)
      setDraft(loaded)
      setPrepAlignment(alignment)
      setValidationErrors({})
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load profile.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function init() {
      try {
        const currentUser = getCurrentUserContext()
        const loaded = await profileService.getProfile(currentUser.id)
        const alignment = await getPreparationAlignmentForSkills(
          loaded.skills,
          loaded.userId
        )
        if (!active) return
        setSavedProfile(loaded)
        setDraft(loaded)
        setPrepAlignment(alignment)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Unable to load profile.")
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    const unsubPrac = domainEvents.subscribe("interviews:practiceChanged", () => {
      if (!draft) return
      void getPreparationAlignmentForSkills(draft.skills, draft.userId).then(
        setPrepAlignment
      )
    })
    return () => unsubPrac()
  }, [draft])

  React.useEffect(() => {
    if (!draft) return
    let active = true
    void getPreparationAlignmentForSkills(draft.skills, draft.userId).then((res) => {
      if (active) setPrepAlignment(res)
    })
    return () => {
      active = false
    }
  }, [draft])

  const isDirty = React.useMemo(() => {
    if (!savedProfile || !draft) return false
    return JSON.stringify(savedProfile) !== JSON.stringify(draft)
  }, [savedProfile, draft])

  React.useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  const completion = React.useMemo(() => {
    if (!draft) return null
    return calculateProfileCompletion(draft)
  }, [draft])

  const updatePersonalInfo = React.useCallback(
    <K extends keyof UserProfile["personalInfo"]>(
      field: K,
      value: UserProfile["personalInfo"][K]
    ) => {
      setDraft((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            [field]: value,
          },
        }
      })
    },
    []
  )

  const updateCareerPreferences = React.useCallback(
    <K extends keyof UserProfile["careerPreferences"]>(
      field: K,
      value: UserProfile["careerPreferences"][K]
    ) => {
      setDraft((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          careerPreferences: {
            ...prev.careerPreferences,
            [field]: value,
          },
        }
      })
    },
    []
  )

  const updateLinks = React.useCallback(
    <K extends keyof UserProfile["links"]>(
      field: K,
      value: UserProfile["links"][K]
    ) => {
      setDraft((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          links: {
            ...prev.links,
            [field]: value,
          },
        }
      })
    },
    []
  )

  const addSkill = React.useCallback(
    (name: string, category: SkillCategory, proficiency: SkillProficiency) => {
      const cleanName = name.trim()
      if (!cleanName) {
        toast.error("Please enter a skill name.")
        return false
      }

      let duplicate = false
      setDraft((prev) => {
        if (!prev) return prev
        if (
          prev.skills.some(
            (s) => s.name.toLowerCase() === cleanName.toLowerCase()
          )
        ) {
          duplicate = true
          return prev
        }
        const nextSkill: ProfileSkill = {
          id: createStableId("sk"),
          name: cleanName,
          category,
          proficiency,
          wantToImprove: false,
        }
        return {
          ...prev,
          skills: [...prev.skills, nextSkill],
        }
      })

      if (duplicate) {
        toast.info(`"${cleanName}" is already in your skills list.`)
        return false
      }
      return true
    },
    []
  )

  const updateSkill = React.useCallback(
    (skillId: string, patch: Partial<ProfileSkill>) => {
      setDraft((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          skills: prev.skills.map((skill) =>
            skill.id === skillId ? { ...skill, ...patch } : skill
          ),
        }
      })
    },
    []
  )

  const removeSkill = React.useCallback((skillId: string) => {
    setDraft((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        skills: prev.skills.filter((skill) => skill.id !== skillId),
      }
    })
  }, [])

  const saveChanges = React.useCallback(async () => {
    if (!draft) return false
    const errors = validateUserProfile(draft)
    setValidationErrors(errors)
    if (hasValidationErrors(errors)) {
      toast.error("Please fix the highlighted profile fields before saving.")
      return false
    }

    setIsSaving(true)
    try {
      const saved = await profileService.saveProfile(draft)
      setSavedProfile(saved)
      setDraft(saved)
      setValidationErrors({})
      toast.success("Profile saved", {
        description:
          "Jobs relevance, Dashboard completion, and Resume sync are now up to date.",
      })
      return true
    } catch (err) {
      toast.error("Could not save profile", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
      return false
    } finally {
      setIsSaving(false)
    }
  }, [draft])

  const discardChanges = React.useCallback(() => {
    if (!savedProfile) return
    setDraft(savedProfile)
    setValidationErrors({})
    toast.info("Unsaved changes discarded")
  }, [savedProfile])

  return {
    draft,
    completion,
    prepAlignment,
    validationErrors,
    isDirty,
    isLoading,
    isSaving,
    error,
    reload: loadWorkspace,
    updatePersonalInfo,
    updateCareerPreferences,
    updateLinks,
    addSkill,
    updateSkill,
    removeSkill,
    saveChanges,
    discardChanges,
  }
}
