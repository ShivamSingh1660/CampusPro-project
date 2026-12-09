"use client"

import * as React from "react"
import { toast } from "sonner"
import { companyService } from "@/features/companies/services/companyService"
import type {
  CompanyDirectoryItem,
  CompanyPrepStatus,
} from "@/features/companies/types/company"
import { filterCompanyDirectory } from "@/features/companies/utils/companyCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { getCurrentUserContext } from "@/shared/services/user/currentUser"

export function useCompaniesDirectory() {
  const [userId, setUserId] = React.useState<string>(() => getCurrentUserContext().id)
  const [items, setItems] = React.useState<CompanyDirectoryItem[]>([])
  const [search, setSearch] = React.useState("")
  const [industry, setIndustry] = React.useState("All")
  const [view, setView] = React.useState<
    "all" | "bookmarked" | "preparing" | "applied"
  >("all")
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      const currentUser = getCurrentUserContext()
      const data = await companyService.getDirectory(currentUser.id)
      setUserId(currentUser.id)
      setItems(data)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Company Directory."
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
        const data = await companyService.getDirectory(currentUser.id)
        if (!active) return
        setUserId(currentUser.id)
        setItems(data)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load Company Directory."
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
    const unsubComp = domainEvents.subscribe("companies:changed", () => {
      void refresh()
    })
    const unsubApps = domainEvents.subscribe("applications:changed", () => {
      void refresh()
    })
    return () => {
      unsubComp()
      unsubApps()
    }
  }, [refresh])

  const industries = React.useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.company.industry)))
    return ["All", ...unique.sort((a, b) => a.localeCompare(b))]
  }, [items])

  const filteredItems = React.useMemo(
    () =>
      filterCompanyDirectory(items, {
        search,
        industry,
        view,
      }),
    [items, search, industry, view]
  )

  const summary = React.useMemo(() => {
    const totalCompanies = items.length
    const bookmarkedCount = items.filter((i) => i.userPrep.bookmarked).length
    const preparingCount = items.filter(
      (i) =>
        i.userPrep.status === "Preparing" ||
        i.userPrep.status === "Ready" ||
        i.userPrep.checklistCompletedKeys.length > 0
    ).length
    const appliedCompaniesCount = items.filter((i) => i.applicationsCount > 0).length
    return {
      totalCompanies,
      bookmarkedCount,
      preparingCount,
      appliedCompaniesCount,
    }
  }, [items])

  const toggleBookmark = React.useCallback(
    async (companyId: string, nextValue: boolean) => {
      try {
        await companyService.setBookmarked(companyId, nextValue, userId)
        await refresh()
        toast.success(
          nextValue ? "Company bookmarked" : "Removed from saved companies"
        )
      } catch (err) {
        toast.error("Could not update bookmark", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [refresh, userId]
  )

  const setCompanyStatus = React.useCallback(
    async (companyId: string, status: CompanyPrepStatus) => {
      try {
        await companyService.setStatus(companyId, status, userId)
        await refresh()
        toast.success(`Preparation status set to ${status}`)
      } catch (err) {
        toast.error("Could not update preparation status", {
          description: err instanceof Error ? err.message : "Please try again.",
        })
      }
    },
    [refresh, userId]
  )

  return {
    items: filteredItems,
    allItemsCount: items.length,
    industries,
    search,
    industry,
    view,
    summary,
    isLoading,
    error,
    setSearch,
    setIndustry,
    setView,
    toggleBookmark,
    setCompanyStatus,
    refresh,
  }
}
