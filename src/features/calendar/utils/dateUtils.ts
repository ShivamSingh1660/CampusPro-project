export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function parseLocalDateKey(dateKey: string): Date {
  const [yStr, mStr, dStr] = dateKey.split("-")
  const y = Number(yStr)
  const m = Number(mStr)
  const d = Number(dStr)
  if (!y || !m || !d) return new Date(Number.NaN)
  return new Date(y, m - 1, d)
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const parsed = parseLocalDateKey(dateKey)
  if (Number.isNaN(parsed.getTime())) return dateKey
  parsed.setDate(parsed.getDate() + days)
  return toLocalDateKey(parsed)
}

export function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function isValidTime24(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function time24ToMinutes(time24?: string): number {
  if (!time24 || !isValidTime24(time24)) return 24 * 60
  const [hStr, mStr] = time24.split(":")
  return Number(hStr) * 60 + Number(mStr)
}

export function formatTime24(time24?: string): string {
  if (!time24 || !isValidTime24(time24)) return "All day"
  const [hStr, mStr] = time24.split(":")
  const hours = Number(hStr)
  const mins = mStr
  const suffix = hours >= 12 ? "PM" : "AM"
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHour}:${mins} ${suffix}`
}

export function combineLocalDateAndTimeMs(
  dateKey: string,
  time24?: string
): number {
  const base = parseLocalDateKey(dateKey)
  if (Number.isNaN(base.getTime())) return Number.NaN
  if (time24 && isValidTime24(time24)) {
    const [hStr, mStr] = time24.split(":")
    base.setHours(Number(hStr), Number(mStr), 0, 0)
  } else {
    base.setHours(23, 59, 0, 0)
  }
  return base.getTime()
}

export function formatShortDateFromKey(dateKey: string): {
  month: string
  day: string
  full: string
} {
  const date = parseLocalDateKey(dateKey)
  if (Number.isNaN(date.getTime())) {
    return { month: "--", day: "--", full: dateKey }
  }
  return {
    month: date.toLocaleDateString("en-IN", { month: "short" }),
    day: String(date.getDate()),
    full: date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }
}
