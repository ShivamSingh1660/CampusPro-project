"use client"

import * as React from "react"
import { toast } from "sonner"
import { bookmarksService } from "@/features/bookmarks/services/bookmarksService"
import type {
  BookmarkCategory,
  BookmarkCategoryFilter,
  BookmarkSortOption,
  UnifiedBookmarkItem,
} from "@/features/bookmarks/types/bookmark"
import {
  computeBookmarksSummary,
  filterAndSortBookmarks,
} from "@/features/bookmarks/utils/bookmarkCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useBookmarksWorkspace() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [allItems, setAllItems] = React.useState<UnifiedBookmarkItem[]>([])
  const [category, setCategory] = React.useState<BookmarkCategoryFilter>("all")
  const [search, setSearch] = React.useState("")
  const [sortBy, setSortBy] = React.useState<BookmarkSortOption>("recent")
  const [isLoading, setIsLoading] = React.useState(true)
  const [isUpdating, setIsUpdating] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const items = await bookmarksService.getAllSavedItems(currentUser.id)
      setUserId(currentUser.id)
      setAllItems(items)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load saved bookmarks."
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
        const items = await bookmarksService.getAllSavedItems(currentUser.id)
        if (!active) return
        setUserId(currentUser.id)
        setAllItems(items)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load saved bookmarks."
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
    const unsubs = [
      domainEvents.subscribe("savedJobs:changed", () => void refresh()),
      domainEvents.subscribe("companies:changed", () => void refresh()),
      domainEvents.subscribe("preparation:changed", () => void refresh()),
      domainEvents.subscribe("interviews:practiceChanged", () => void refresh()),
      domainEvents.subscribe("coding:changed", () => void refresh()),
    ]
    return () => {
      unsubs.forEach((unsub) => unsub())
    }
  }, [refresh])

  const summary = React.useMemo(
    () => computeBookmarksSummary(allItems),
    [allItems]
  )

  const filteredItems = React.useMemo(
    () => filterAndSortBookmarks(allItems, { category, search, sortBy }),
    [allItems, category, search, sortBy]
  )

  const removeBookmark = React.useCallback(
    async (itemCategory: BookmarkCategory, sourceId: string) => {
      setIsUpdating(true)
      try {
        await bookmarksService.removeBookmark(itemCategory, sourceId, userId)
        await refresh()
        toast.success("Removed from Bookmarks", {
          description: "Synchronized with source module.",
        })
      } catch (err) {
        toast.error("Could not remove bookmark", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      } finally {
        setIsUpdating(false)
      }
    },
    [refresh, userId]
  )

  return {
    items: filteredItems,
    allItemsCount: allItems.length,
    summary,
    category,
    search,
    sortBy,
    isLoading,
    isUpdating,
    error,
    setCategory,
    setSearch,
    setSortBy,
    removeBookmark,
    refresh,
  }
}
