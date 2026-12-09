export type BookmarkCategory =
  | "job"
  | "company"
  | "preparation"
  | "interview"
  | "coding"

export type BookmarkCategoryFilter = "all" | BookmarkCategory
export type BookmarkSortOption = "recent" | "alphabetical"

export interface UnifiedBookmarkItem {
  id: string
  category: BookmarkCategory
  sourceId: string
  title: string
  subtitle: string
  metaBadges: string[]
  savedAt: string
  href: string
}

export interface BookmarksAnalyticsSummary {
  totalSaved: number
  countsByCategory: Record<BookmarkCategory, number>
  recentlySavedItems: UnifiedBookmarkItem[]
}
