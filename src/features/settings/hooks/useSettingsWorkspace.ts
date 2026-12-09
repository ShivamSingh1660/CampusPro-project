"use client"

import * as React from "react"
import { toast } from "sonner"
import { createDefaultUserProfile, profileRepository } from "@/features/profile/services/profileRepository"
import type { UserProfile } from "@/features/profile/types/profile"
import { calculateProfileCompletion } from "@/features/profile/utils/profileCalculations"
import { createDefaultUserSettings } from "@/features/settings/services/settingsRepository"
import { settingsService } from "@/features/settings/services/settingsService"
import type {
  AuthOperationResult,
  SettingsSectionId,
  UpdateUserSettingsInput,
  UserSettingsRecord,
} from "@/features/settings/types/settings"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useSettingsWorkspace() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [settings, setSettings] = React.useState<UserSettingsRecord>(() =>
    createDefaultUserSettings(getCurrentUserContext().id)
  )
  const [profile, setProfile] = React.useState<UserProfile>(() =>
    createDefaultUserProfile(getCurrentUserContext().id)
  )
  const [activeSection, setActiveSection] =
    React.useState<SettingsSectionId>("overview")
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false)
  const [pendingSectionSwitch, setPendingSectionSwitch] =
    React.useState<SettingsSectionId | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const [nextSettings, nextProfile] = await Promise.all([
        settingsService.getUserSettings(currentUser.id),
        profileRepository.getByUserId(currentUser.id),
      ])
      setUserId(currentUser.id)
      setSettings(nextSettings)
      setProfile(nextProfile)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Settings."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function init() {
      try {
        const currentUser = getCurrentUserContext()
        const [nextSettings, nextProfile] = await Promise.all([
          settingsService.getUserSettings(currentUser.id),
          profileRepository.getByUserId(currentUser.id),
        ])
        if (!active) return
        setUserId(currentUser.id)
        setSettings(nextSettings)
        setProfile(nextProfile)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load Settings."
        )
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
    const unsubSettings = domainEvents.subscribe("settings:changed", () => {
      void refresh()
    })
    const unsubProfile = domainEvents.subscribe("profile:changed", () => {
      void refresh()
    })
    return () => {
      unsubSettings()
      unsubProfile()
    }
  }, [refresh])

  const profileCompletion = React.useMemo(
    () => calculateProfileCompletion(profile),
    [profile]
  )

  const requestSectionChange = React.useCallback(
    (nextSection: SettingsSectionId) => {
      if (nextSection === activeSection) return
      if (hasUnsavedChanges) {
        setPendingSectionSwitch(nextSection)
        return
      }
      setActiveSection(nextSection)
    },
    [activeSection, hasUnsavedChanges]
  )

  const confirmDiscardAndSwitch = React.useCallback(() => {
    if (!pendingSectionSwitch) return
    setHasUnsavedChanges(false)
    setActiveSection(pendingSectionSwitch)
    setPendingSectionSwitch(null)
  }, [pendingSectionSwitch])

  const cancelSectionSwitch = React.useCallback(() => {
    setPendingSectionSwitch(null)
  }, [])

  const saveSettingsPatch = React.useCallback(
    async (
      patch: UpdateUserSettingsInput,
      successTitle = "Settings saved"
    ) => {
      setIsSaving(true)
      try {
        const updated = await settingsService.updateSettings(patch, userId)
        setSettings(updated)
        setHasUnsavedChanges(false)
        toast.success(successTitle)
        return true
      } catch (err) {
        toast.error("Could not save settings", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [userId]
  )

  const resetToDefaults = React.useCallback(async () => {
    setIsSaving(true)
    try {
      const updated = await settingsService.resetToDefaults(userId)
      setSettings(updated)
      setHasUnsavedChanges(false)
      toast.success("Preferences reset to defaults")
      return true
    } catch (err) {
      toast.error("Could not reset settings", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
      return false
    } finally {
      setIsSaving(false)
    }
  }, [userId])

  const exportDataJson = React.useCallback(async () => {
    setIsSaving(true)
    try {
      const payload = await settingsService.exportUserData(userId)
      const jsonString = JSON.stringify(payload, null, 2)
      const blob = new Blob([jsonString], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `campuspro-export-${userId}-${new Date()
        .toISOString()
        .slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      toast.success("Personal data exported", {
        description: "Credential-free JSON archive downloaded.",
      })
      return true
    } catch (err) {
      toast.error("Export failed", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
      return false
    } finally {
      setIsSaving(false)
    }
  }, [userId])

  const clearLocalData = React.useCallback(async () => {
    setIsSaving(true)
    try {
      const result = await settingsService.clearCurrentUserLocalData(userId)
      await refresh()
      setHasUnsavedChanges(false)
      toast.success("Local application activity cleared", {
        description: `${result.clearedKeysCount} user-scoped storage group(s) cleared. Shared job catalog was preserved.`,
      })
      return true
    } catch (err) {
      toast.error("Could not clear local data", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
      return false
    } finally {
      setIsSaving(false)
    }
  }, [refresh, userId])

  const submitPasswordChange = React.useCallback(
    async (input: {
      currentPassword: string
      newPassword: string
      confirmPassword: string
    }): Promise<AuthOperationResult> => {
      setIsSaving(true)
      try {
        return await settingsService.requestPasswordChange(input)
      } finally {
        setIsSaving(false)
      }
    },
    []
  )

  const signOutOtherSessions = React.useCallback(async () => {
    setIsSaving(true)
    try {
      return await settingsService.requestSignOutOtherSessions()
    } finally {
      setIsSaving(false)
    }
  }, [])

  const submitAccountDeletion = React.useCallback(async (confirmText: string) => {
    setIsSaving(true)
    try {
      return await settingsService.requestAccountDeletion(confirmText)
    } finally {
      setIsSaving(false)
    }
  }, [])

  return {
    userId,
    settings,
    profile,
    profileCompletion,
    activeSection,
    hasUnsavedChanges,
    pendingSectionSwitch,
    isLoading,
    isSaving,
    error,
    setHasUnsavedChanges,
    requestSectionChange,
    confirmDiscardAndSwitch,
    cancelSectionSwitch,
    saveSettingsPatch,
    resetToDefaults,
    exportDataJson,
    clearLocalData,
    submitPasswordChange,
    signOutOtherSessions,
    submitAccountDeletion,
    refresh,
  }
}
