// A day schedule's geometry: where an hour stands in the day's window, the
// whole hours it marks and an hour as a clock reading. Framework-free.

/** Where hour `h` (fractional) stands in the `from..to` window, as a CSS
 * percentage from its top, held inside the window. */
export const scheduleAt = (h: number, from: number, to: number): string =>
  `${((Math.min(Math.max(h, from), to) - from) / Math.max(1, to - from)) * 100}%`

/** The whole hours inside the window. */
export const scheduleHours = (from: number, to: number): number[] =>
  Array.from({ length: Math.floor(to) - Math.ceil(from) + 1 }, (_, i) => Math.ceil(from) + i)

/** A fractional hour as `HH:MM`. */
export const scheduleTime = (h: number): string =>
  `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`

/** `now` when it falls inside the window, else nothing. */
export const scheduleNow = (now: number | undefined, from: number, to: number): number | undefined =>
  now !== undefined && now >= from && now <= to ? now : undefined

/** The share of the window an event from `start` to `end` covers, as a CSS
 * percentage, cut to the window. */
export const scheduleSpan = (start: number, end: number, from: number, to: number): string =>
  `${((Math.min(end, to) - Math.max(start, from)) / Math.max(1, to - from)) * 100}%`
