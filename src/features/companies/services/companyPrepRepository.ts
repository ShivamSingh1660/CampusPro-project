import {
  COMPANY_PREP_CHECKLIST_ITEMS,
  type CompanyNoteItem,
  type CompanyPrepStatus,
  type UserCompanyPrepRecord,
} from "@/features/companies/types/company"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface CompanyPrepRepository {
  getAllByUser(userId: string): Promise<UserCompanyPrepRecord[]>
  getByCompany(
    userId: string,
    companyId: string
  ): Promise<UserCompanyPrepRecord>
  markExplored(
    userId: string,
    companyId: string
  ): Promise<UserCompanyPrepRecord>
  setBookmarked(
    userId: string,
    companyId: string,
    bookmarked: boolean
  ): Promise<UserCompanyPrepRecord>
  setStatus(
    userId: string,
    companyId: string,
    status: CompanyPrepStatus
  ): Promise<UserCompanyPrepRecord>
  toggleChecklistItem(
    userId: string,
    companyId: string,
    itemKey: string
  ): Promise<UserCompanyPrepRecord>
  addNote(
    userId: string,
    companyId: string,
    content: string
  ): Promise<UserCompanyPrepRecord>
  updateNote(
    userId: string,
    companyId: string,
    noteId: string,
    content: string
  ): Promise<UserCompanyPrepRecord>
  deleteNote(
    userId: string,
    companyId: string,
    noteId: string
  ): Promise<UserCompanyPrepRecord>
  saveUserSelectionNotes(
    userId: string,
    companyId: string,
    notes: string
  ): Promise<UserCompanyPrepRecord>
}

const COMPANY_PREP_STORAGE_VERSION = 1
const VALID_STATUSES: ReadonlySet<CompanyPrepStatus> = new Set([
  "Not Started",
  "Preparing",
  "Ready",
])
const VALID_CHECKLIST_KEYS = new Set(
  COMPANY_PREP_CHECKLIST_ITEMS.map((item) => item.key)
)

export function createEmptyCompanyPrepRecord(
  userId: string,
  companyId: string
): UserCompanyPrepRecord {
  return {
    id: `cprep_${userId}_${companyId}`,
    userId,
    companyId,
    bookmarked: false,
    explored: false,
    status: "Not Started",
    checklistCompletedKeys: [],
    notes: [],
    userSelectionNotes: "",
    updatedAt: new Date(0).toISOString(),
  }
}

function isValidNote(raw: unknown): raw is CompanyNoteItem {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.content === "string" &&
    typeof r.createdAt === "string" &&
    typeof r.updatedAt === "string"
  )
}

function isValidCompanyPrepRecord(raw: unknown): raw is UserCompanyPrepRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.companyId === "string" &&
    r.companyId.length > 0 &&
    typeof r.bookmarked === "boolean" &&
    typeof r.explored === "boolean" &&
    typeof r.status === "string" &&
    VALID_STATUSES.has(r.status as CompanyPrepStatus) &&
    Array.isArray(r.checklistCompletedKeys) &&
    Array.isArray(r.notes) &&
    typeof r.userSelectionNotes === "string" &&
    typeof r.updatedAt === "string"
  )
}

function validateCompanyPrepRecords(
  raw: unknown
): UserCompanyPrepRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: UserCompanyPrepRecord[] = []
  for (const item of raw) {
    if (!isValidCompanyPrepRecord(item)) continue
    const key = `${item.userId}::${item.companyId}`
    if (seen.has(key)) continue
    seen.add(key)

    const validKeys = Array.from(
      new Set(
        item.checklistCompletedKeys.filter(
          (k): k is string => typeof k === "string" && VALID_CHECKLIST_KEYS.has(k)
        )
      )
    )
    const validNotes = item.notes.filter(isValidNote)

    valid.push({
      ...item,
      checklistCompletedKeys: validKeys,
      notes: validNotes,
    })
  }
  return valid
}

export class LocalCompanyPrepRepository implements CompanyPrepRepository {
  private readAll(): UserCompanyPrepRecord[] {
    return versionedStorage.read<UserCompanyPrepRecord[]>(
      STORAGE_KEYS.COMPANY_PREP,
      COMPANY_PREP_STORAGE_VERSION,
      validateCompanyPrepRecords,
      []
    ).data
  }

  private writeAll(records: UserCompanyPrepRecord[]): void {
    const res = versionedStorage.write(
      STORAGE_KEYS.COMPANY_PREP,
      COMPANY_PREP_STORAGE_VERSION,
      records
    )
    if (!res.ok) {
      throw new Error(res.error || "Failed to persist company preparation data.")
    }
  }

  private upsertRecord(
    userId: string,
    companyId: string,
    updater: (current: UserCompanyPrepRecord) => UserCompanyPrepRecord,
    emitEvent = true
  ): UserCompanyPrepRecord {
    const all = this.readAll()
    const existing = all.find(
      (r) => r.userId === userId && r.companyId === companyId
    )
    const base = existing ?? createEmptyCompanyPrepRecord(userId, companyId)
    const next = updater(base)

    const nextAll = existing
      ? all.map((r) =>
          r.userId === userId && r.companyId === companyId ? next : r
        )
      : [next, ...all]

    this.writeAll(nextAll)
    if (emitEvent) {
      domainEvents.emit("companies:changed", { userId, companyId })
    }
    return next
  }

  async getAllByUser(userId: string): Promise<UserCompanyPrepRecord[]> {
    return this.readAll().filter((r) => r.userId === userId)
  }

  async getByCompany(
    userId: string,
    companyId: string
  ): Promise<UserCompanyPrepRecord> {
    const found = this.readAll().find(
      (r) => r.userId === userId && r.companyId === companyId
    )
    return found ?? createEmptyCompanyPrepRecord(userId, companyId)
  }

  async markExplored(
    userId: string,
    companyId: string
  ): Promise<UserCompanyPrepRecord> {
    const all = this.readAll()
    const existing = all.find(
      (r) => r.userId === userId && r.companyId === companyId
    )
    if (existing?.explored) return existing

    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      explored: true,
      updatedAt: new Date().toISOString(),
    }))
  }

  async setBookmarked(
    userId: string,
    companyId: string,
    bookmarked: boolean
  ): Promise<UserCompanyPrepRecord> {
    const now = new Date().toISOString()
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      bookmarked,
      bookmarkedAt: bookmarked ? current.bookmarkedAt ?? now : undefined,
      updatedAt: now,
    }))
  }

  async setStatus(
    userId: string,
    companyId: string,
    status: CompanyPrepStatus
  ): Promise<UserCompanyPrepRecord> {
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      status,
      explored: current.explored || status !== "Not Started",
      updatedAt: new Date().toISOString(),
    }))
  }

  async toggleChecklistItem(
    userId: string,
    companyId: string,
    itemKey: string
  ): Promise<UserCompanyPrepRecord> {
    if (!VALID_CHECKLIST_KEYS.has(itemKey)) {
      throw new Error(`Invalid company checklist item key: ${itemKey}`)
    }
    return this.upsertRecord(userId, companyId, (current) => {
      const exists = current.checklistCompletedKeys.includes(itemKey)
      const nextKeys = exists
        ? current.checklistCompletedKeys.filter((k) => k !== itemKey)
        : [...current.checklistCompletedKeys, itemKey]

      const nextStatus: CompanyPrepStatus =
        nextKeys.length > 0 && current.status === "Not Started"
          ? "Preparing"
          : current.status

      return {
        ...current,
        explored: true,
        status: nextStatus,
        checklistCompletedKeys: nextKeys,
        updatedAt: new Date().toISOString(),
      }
    })
  }

  async addNote(
    userId: string,
    companyId: string,
    content: string
  ): Promise<UserCompanyPrepRecord> {
    const trimmed = content.trim()
    if (!trimmed) {
      throw new Error("Note content cannot be empty.")
    }
    const now = new Date().toISOString()
    const note: CompanyNoteItem = {
      id: createStableId("cnote"),
      content: trimmed,
      createdAt: now,
      updatedAt: now,
    }
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      explored: true,
      notes: [note, ...current.notes],
      updatedAt: now,
    }))
  }

  async updateNote(
    userId: string,
    companyId: string,
    noteId: string,
    content: string
  ): Promise<UserCompanyPrepRecord> {
    const trimmed = content.trim()
    if (!trimmed) {
      throw new Error("Note content cannot be empty.")
    }
    const now = new Date().toISOString()
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      notes: current.notes.map((n) =>
        n.id === noteId ? { ...n, content: trimmed, updatedAt: now } : n
      ),
      updatedAt: now,
    }))
  }

  async deleteNote(
    userId: string,
    companyId: string,
    noteId: string
  ): Promise<UserCompanyPrepRecord> {
    const now = new Date().toISOString()
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      notes: current.notes.filter((n) => n.id !== noteId),
      updatedAt: now,
    }))
  }

  async saveUserSelectionNotes(
    userId: string,
    companyId: string,
    notes: string
  ): Promise<UserCompanyPrepRecord> {
    const now = new Date().toISOString()
    return this.upsertRecord(userId, companyId, (current) => ({
      ...current,
      explored: true,
      userSelectionNotes: notes,
      updatedAt: now,
    }))
  }
}

export const companyPrepRepository: CompanyPrepRepository =
  new LocalCompanyPrepRepository()
