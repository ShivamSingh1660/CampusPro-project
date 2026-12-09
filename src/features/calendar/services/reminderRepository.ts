import type {
  CalendarReminderRecord,
  CreateReminderInput,
  EventPriority,
  UpdateReminderInput,
} from "@/features/calendar/types/calendar"
import { isValidDateKey, isValidTime24 } from "@/features/calendar/utils/dateUtils"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface ReminderRepository {
  getAllByUser(userId: string): Promise<CalendarReminderRecord[]>
  create(
    input: CreateReminderInput,
    userId: string
  ): Promise<CalendarReminderRecord>
  update(
    reminderId: string,
    patch: UpdateReminderInput,
    userId: string
  ): Promise<CalendarReminderRecord | null>
  delete(reminderId: string, userId: string): Promise<boolean>
}

const REMINDERS_VERSION = 1
const VALID_PRIORITIES: ReadonlySet<EventPriority> = new Set([
  "Low",
  "Medium",
  "High",
])

function isValidReminder(raw: unknown): raw is CalendarReminderRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.userId === "string" &&
    r.userId.length > 0 &&
    typeof r.title === "string" &&
    typeof r.date === "string" &&
    isValidDateKey(r.date) &&
    (r.time === undefined ||
      r.time === "" ||
      (typeof r.time === "string" && isValidTime24(r.time))) &&
    typeof r.description === "string" &&
    typeof r.priority === "string" &&
    VALID_PRIORITIES.has(r.priority as EventPriority) &&
    typeof r.completed === "boolean" &&
    typeof r.createdAt === "string" &&
    typeof r.updatedAt === "string"
  )
}

function validateReminders(raw: unknown): CalendarReminderRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seen = new Set<string>()
  const valid: CalendarReminderRecord[] = []
  for (const item of raw) {
    if (!isValidReminder(item)) continue
    if (seen.has(item.id)) continue
    seen.add(item.id)
    valid.push(item)
  }
  return valid
}

export class LocalReminderRepository implements ReminderRepository {
  private readAll(): CalendarReminderRecord[] {
    return versionedStorage.read<CalendarReminderRecord[]>(
      STORAGE_KEYS.CALENDAR_REMINDERS,
      REMINDERS_VERSION,
      validateReminders,
      []
    ).data
  }

  private writeAll(records: CalendarReminderRecord[]): void {
    const res = versionedStorage.write(
      STORAGE_KEYS.CALENDAR_REMINDERS,
      REMINDERS_VERSION,
      records
    )
    if (!res.ok) {
      throw new Error(res.error || "Failed to persist reminder.")
    }
  }

  async getAllByUser(userId: string): Promise<CalendarReminderRecord[]> {
    return this.readAll().filter((rec) => rec.userId === userId)
  }

  async create(
    input: CreateReminderInput,
    userId: string
  ): Promise<CalendarReminderRecord> {
    if (!input.title.trim()) throw new Error("Reminder title is required.")
    if (!isValidDateKey(input.date)) throw new Error("Valid reminder date is required.")
    const cleanTime = input.time?.trim() || undefined
    if (cleanTime && !isValidTime24(cleanTime)) {
      throw new Error("Invalid reminder time.")
    }

    const now = new Date().toISOString()
    const record: CalendarReminderRecord = {
      id: createStableId("rem"),
      userId,
      title: input.title.trim(),
      date: input.date,
      time: cleanTime,
      description: input.description.trim(),
      priority: input.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    }

    const all = this.readAll()
    this.writeAll([record, ...all])
    domainEvents.emit("reminders:changed", {
      userId,
      reminderId: record.id,
    })
    return record
  }

  async update(
    reminderId: string,
    patch: UpdateReminderInput,
    userId: string
  ): Promise<CalendarReminderRecord | null> {
    const all = this.readAll()
    const existing = all.find((r) => r.id === reminderId && r.userId === userId)
    if (!existing) return null

    const nextDate = patch.date ?? existing.date
    if (!isValidDateKey(nextDate)) throw new Error("Invalid reminder date.")

    const nextTime =
      patch.time !== undefined ? patch.time.trim() || undefined : existing.time
    if (nextTime && !isValidTime24(nextTime)) {
      throw new Error("Invalid reminder time.")
    }

    const nextTitle =
      patch.title !== undefined ? patch.title.trim() : existing.title
    if (!nextTitle) throw new Error("Reminder title cannot be empty.")

    const updated: CalendarReminderRecord = {
      ...existing,
      ...patch,
      title: nextTitle,
      date: nextDate,
      time: nextTime,
      description:
        patch.description !== undefined
          ? patch.description.trim()
          : existing.description,
      updatedAt: new Date().toISOString(),
    }

    this.writeAll(all.map((r) => (r.id === reminderId ? updated : r)))
    domainEvents.emit("reminders:changed", {
      userId,
      reminderId: updated.id,
    })
    return updated
  }

  async delete(reminderId: string, userId: string): Promise<boolean> {
    const all = this.readAll()
    const exists = all.some((r) => r.id === reminderId && r.userId === userId)
    if (!exists) return false

    this.writeAll(all.filter((r) => !(r.id === reminderId && r.userId === userId)))
    domainEvents.emit("reminders:changed", {
      userId,
      reminderId,
    })
    return true
  }
}

export const reminderRepository: ReminderRepository =
  new LocalReminderRepository()
