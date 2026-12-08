import type { RecentlyViewedJob } from "@/features/jobs/types/job"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { STORAGE_KEYS, versionedStorage } from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface RecentlyViewedRepository {
  getByUser(userId: string, limit?: number): Promise<RecentlyViewedJob[]>
  recordView(jobId: string, userId: string): Promise<void>
}

const RECENTLY_VIEWED_VERSION = 1
const MAX_RECENT_ITEMS = 12

function validateRecentlyViewed(raw: unknown): RecentlyViewedJob[] | null {
  if (!Array.isArray(raw)) return null
  return raw.filter((item): item is RecentlyViewedJob => {
    if (typeof item !== "object" || item === null) return false
    const r = item as Record<string, unknown>
    return (
      typeof r.id === "string" &&
      typeof r.userId === "string" &&
      typeof r.jobId === "string" &&
      typeof r.viewedAt === "string"
    )
  })
}

export class LocalRecentlyViewedRepository implements RecentlyViewedRepository {
  private readAll(): RecentlyViewedJob[] {
    return versionedStorage.read<RecentlyViewedJob[]>(
      STORAGE_KEYS.RECENTLY_VIEWED_JOBS,
      RECENTLY_VIEWED_VERSION,
      validateRecentlyViewed,
      []
    ).data
  }

  async getByUser(userId: string, limit = 5): Promise<RecentlyViewedJob[]> {
    return this.readAll()
      .filter((item) => item.userId === userId)
      .sort((a, b) => Date.parse(b.viewedAt) - Date.parse(a.viewedAt))
      .slice(0, limit)
  }

  async recordView(jobId: string, userId: string): Promise<void> {
    const existing = this.readAll()
    const filtered = existing.filter(
      (item) => !(item.userId === userId && item.jobId === jobId)
    )
    const nextItem: RecentlyViewedJob = {
      id: createStableId("view"),
      userId,
      jobId,
      viewedAt: new Date().toISOString(),
    }

    const userItems = [nextItem, ...filtered.filter((i) => i.userId === userId)].slice(
      0,
      MAX_RECENT_ITEMS
    )
    const otherUsers = filtered.filter((i) => i.userId !== userId)
    versionedStorage.write(STORAGE_KEYS.RECENTLY_VIEWED_JOBS, RECENTLY_VIEWED_VERSION, [
      ...userItems,
      ...otherUsers,
    ])
    domainEvents.emit("jobs:viewed", { userId, jobId })
  }
}

export const recentlyViewedRepository: RecentlyViewedRepository =
  new LocalRecentlyViewedRepository()
