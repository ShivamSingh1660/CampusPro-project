"use client"

import * as React from "react"
import { toast } from "sonner"
import { companyService } from "@/features/companies/services/companyService"
import type {
  CompanyDetailWorkspaceData,
  CompanyPrepStatus,
} from "@/features/companies/types/company"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useCompanyDetail(companyId: string) {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [data, setData] = React.useState<CompanyDetailWorkspaceData | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const next = await companyService.getCompanyDetail(
        companyId,
        currentUser.id
      )
      setUserId(currentUser.id)
      setData(next)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load company workspace."
      )
    } finally {
      setIsLoading(false)
    }
  }, [companyId])

  React.useEffect(() => {
    let active = true

    async function init() {
      try {
        const currentUser = getCurrentUserContext()
        const next = await companyService.getCompanyDetail(
          companyId,
          currentUser.id
        )
        if (!active) return
        setUserId(currentUser.id)
        setData(next)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load company workspace."
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [companyId])

  React.useEffect(() => {
    const unsubs = [
      domainEvents.subscribe("companies:changed", (payload) => {
        if (payload.companyId === companyId) {
          void refresh()
        }
      }),
      domainEvents.subscribe("applications:changed", () => void refresh()),
      domainEvents.subscribe("preparation:changed", () => void refresh()),
      domainEvents.subscribe("interviews:practiceChanged", () => void refresh()),
    ]
    return () => {
      unsubs.forEach((unsub) => unsub())
    }
  }, [companyId, refresh])

  const toggleBookmark = React.useCallback(async () => {
    if (!data) return
    setIsSaving(true)
    try {
      const next = !data.userPrep.bookmarked
      await companyService.setBookmarked(companyId, next, userId)
      await refresh()
      toast.success(next ? "Company bookmarked" : "Bookmark removed")
    } catch (err) {
      toast.error("Could not update bookmark", {
        description: err instanceof Error ? err.message : "Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }, [companyId, data, refresh, userId])

  const updateStatus = React.useCallback(
    async (status: CompanyPrepStatus) => {
      setIsSaving(true)
      try {
        await companyService.setStatus(companyId, status, userId)
        await refresh()
        toast.success(`Status updated to ${status}`)
      } catch (err) {
        toast.error("Could not update status", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  const toggleChecklistItem = React.useCallback(
    async (itemKey: string) => {
      setIsSaving(true)
      try {
        await companyService.toggleChecklistItem(companyId, itemKey, userId)
        await refresh()
      } catch (err) {
        toast.error("Could not update checklist item", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  const addNote = React.useCallback(
    async (content: string) => {
      setIsSaving(true)
      try {
        await companyService.addNote(companyId, content, userId)
        await refresh()
        toast.success("Personal note added")
        return true
      } catch (err) {
        toast.error("Could not save note", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  const updateNote = React.useCallback(
    async (noteId: string, content: string) => {
      setIsSaving(true)
      try {
        await companyService.updateNote(companyId, noteId, content, userId)
        await refresh()
        toast.success("Note updated")
        return true
      } catch (err) {
        toast.error("Could not update note", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  const deleteNote = React.useCallback(
    async (noteId: string) => {
      setIsSaving(true)
      try {
        await companyService.deleteNote(companyId, noteId, userId)
        await refresh()
        toast.success("Note deleted")
      } catch (err) {
        toast.error("Could not delete note", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  const saveUserSelectionNotes = React.useCallback(
    async (notes: string) => {
      setIsSaving(true)
      try {
        await companyService.saveUserSelectionNotes(companyId, notes, userId)
        await refresh()
        toast.success("Your selection process notes saved")
      } catch (err) {
        toast.error("Could not save notes", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsSaving(false)
      }
    },
    [companyId, refresh, userId]
  )

  return {
    data,
    isLoading,
    isSaving,
    error,
    toggleBookmark,
    updateStatus,
    toggleChecklistItem,
    addNote,
    updateNote,
    deleteNote,
    saveUserSelectionNotes,
    refresh,
  }
}
