// The date pickers' calendar math, framework-free: ISO `YYYY-MM-DD` days
// and `YYYY-MM` months in local time (no timezone ever enters), the
// month grid Monday first, and where each key moves a day or a month.

/** The weekday heads, Monday first. */
export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

/** The month labels, January first. */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** An ISO day as a local date at midnight, or null when it is none. */
export function parseISO(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

/** A local date as its ISO day. */
export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

/** An ISO day held between optional ISO bounds. */
export function clampISO(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min
  if (max && iso > max) return max
  return iso
}

/** Whether an ISO day lies outside optional ISO bounds. */
export const outsideISO = (iso: string, min?: string, max?: string): boolean =>
  !!((min && iso < min) || (max && iso > max))

export type CalendarDay = { iso: string; day: number; inMonth: boolean }

/** The six Monday-first weeks a month's grid shows, the days around it
 * included. */
export function monthWeeks(year: number, month: number): CalendarDay[][] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const cur = new Date(first)
  cur.setDate(first.getDate() - offset)
  const rows: CalendarDay[][] = []
  for (let w = 0; w < 6; w++) {
    const row: CalendarDay[] = []
    for (let d = 0; d < 7; d++) {
      row.push({ iso: toISO(cur), day: cur.getDate(), inMonth: cur.getMonth() === month })
      cur.setDate(cur.getDate() + 1)
    }
    rows.push(row)
  }
  return rows
}

/** A month's heading: "March 2026". */
export const monthLabel = (d: Date): string =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(d)

/** Where a grid key moves the day from `base`: arrows a day or a week,
 * PageUp/PageDown a month, Home/End the week's edges; null for any other
 * key. */
export function calendarStep(key: string, base: Date): Date | null {
  const d = new Date(base)
  if (key === "ArrowLeft") d.setDate(d.getDate() - 1)
  else if (key === "ArrowRight") d.setDate(d.getDate() + 1)
  else if (key === "ArrowUp") d.setDate(d.getDate() - 7)
  else if (key === "ArrowDown") d.setDate(d.getDate() + 7)
  else if (key === "PageUp") d.setMonth(d.getMonth() - 1)
  else if (key === "PageDown") d.setMonth(d.getMonth() + 1)
  else if (key === "Home") d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  else if (key === "End") d.setDate(d.getDate() + (6 - ((d.getDay() + 6) % 7)))
  else return null
  return d
}

/** An ISO day as a reader reads it ("Mar 4, 2026"); anything else as it is. */
export function humanDate(iso: string): string {
  if (!iso) return ""
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00`))
}

/** A `YYYY-MM` month as its year and month index; anything else as now. */
export function parseMonth(v: string): { year: number; month: number } {
  const m = /^(\d{4})-(\d{2})$/.exec(v)
  const now = new Date()
  return m ? { year: Number(m[1]), month: Number(m[2]) - 1 } : { year: now.getFullYear(), month: now.getMonth() }
}

/** A year and month index as `YYYY-MM`. */
export const monthISO = (year: number, month: number): string => `${year}-${String(month + 1).padStart(2, "0")}`

/** Where an arrow moves the month in a three-column grid of twelve,
 * wrapping; null for any other key. */
export function monthStep(key: string, active: number): number | null {
  if (key === "ArrowLeft") return (active + 11) % 12
  if (key === "ArrowRight") return (active + 1) % 12
  if (key === "ArrowUp") return (active + 9) % 12
  if (key === "ArrowDown") return (active + 3) % 12
  return null
}
