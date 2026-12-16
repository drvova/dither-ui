// The text family's formatters: a duration, a file size and a time
// relative to now, as words a reader reads. Framework-free: every layer's
// `DurationText`, `FileSizeText` and `RelativeTime` print through these.

/** Milliseconds → a smart human duration: precision drops as magnitude grows
 * (500ms → 45s → 2m 5s → 22h 20m → 1d 1h), no zero-padding clutter. */
export function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  if (ms < 1000) return `${ms}ms`
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  const rs = s % 60
  if (m < 60) return rs > 0 ? `${m}m ${rs}s` : `${m}m`
  const h = Math.floor(m / 60)
  const rm = m % 60
  if (h < 24) return rm > 0 ? `${h}h ${rm}m` : `${h}h`
  const d = Math.floor(h / 24)
  const rh = h % 24
  return rh > 0 ? `${d}d ${rh}h` : `${d}d`
}

const UNITS = ["B", "KB", "MB", "GB", "TB", "PB"] as const

/** Bytes → human units. 1024-based (the convention disk tools actually use),
 * sub-KB sizes stay whole numbers, sign preserved. */
export function formatFileSize(n: number, decimals: number, locale: string): string {
  const abs = Math.abs(n)
  if (abs < 1024) return `${n} ${UNITS[0]}`
  let unit = 1
  let scaled = abs / 1024
  while (scaled >= 1024 && unit < UNITS.length - 1) {
    scaled /= 1024
    unit++
  }
  const fixed = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(scaled)
  return `${n < 0 ? "-" : ""}${fixed} ${UNITS[unit]}`
}

/** "3 minutes ago" / "in 2 days" through Intl.RelativeTimeFormat: the unit
 * ladder picks the largest sane unit, `numeric: "auto"` turns zero into
 * "now". `now` is the clock it is read against, ms. */
export function formatRelative(date: Date | string | number, now: number, locale: string): string {
  const target = new Date(date).getTime()
  const diffMs = target - now // negative = past, positive = future
  const sgn = Math.sign(diffMs)
  const abs = Math.abs(diffMs)
  const sec = abs / 1000
  const min = sec / 60
  const hr = min / 60
  const day = hr / 24
  const week = day / 7
  const month = day / 30.44
  const year = day / 365.25

  let value: number
  let unit: Intl.RelativeTimeFormatUnit
  if (sec < 45) [value, unit] = [Math.round(sgn * sec), "second"]
  else if (min < 45) [value, unit] = [Math.round(sgn * min), "minute"]
  else if (hr < 22) [value, unit] = [Math.round(sgn * hr), "hour"]
  else if (day < 6) [value, unit] = [Math.round(sgn * day), "day"]
  else if (week < 4) [value, unit] = [Math.round(sgn * week), "week"]
  else if (month < 11) [value, unit] = [Math.round(sgn * month), "month"]
  else [value, unit] = [Math.round(sgn * year), "year"]

  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(value, unit)
}

/** The glyphs of ASCII art from empty to full. */
const RAMP = " .:-=+*#%@"

/** A word printed as ASCII art: rasterised to an offscreen canvas, its
 * coverage mapped to a ramp of glyphs, `columns` wide (8 to 200), a line
 * each row. `null` where no 2D canvas exists. */
export function asciiArt(text: string, columns: number): string | null {
  const cvs = document.createElement("canvas")
  const ctx = cvs.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  const cols = Math.max(8, Math.min(200, Math.round(columns)))
  const fontPx = 80
  const font = `bold ${fontPx}px ui-monospace, "SFMono-Regular", monospace`
  ctx.font = font
  const w = Math.max(1, Math.ceil(ctx.measureText(text).width))
  const h = Math.ceil(fontPx * 1.25)
  cvs.width = w
  cvs.height = h
  ctx.font = font
  ctx.textBaseline = "middle"
  ctx.fillStyle = "#fff"
  ctx.clearRect(0, 0, w, h)
  ctx.fillText(text, 0, h / 2)
  const cellW = w / cols
  const rows = Math.max(3, Math.round(h / (cellW * 1.9)))
  const cellH = h / rows
  const data = ctx.getImageData(0, 0, w, h).data
  let out = ""
  for (let ry = 0; ry < rows; ry++) {
    let line = ""
    for (let cx = 0; cx < cols; cx++) {
      const px = Math.min(w - 1, Math.floor((cx + 0.5) * cellW))
      const py = Math.min(h - 1, Math.floor((ry + 0.5) * cellH))
      const a = data[(py * w + px) * 4 + 3] / 255
      line += RAMP[Math.min(RAMP.length - 1, Math.floor(a * RAMP.length))]
    }
    out += `${line}\n`
  }
  return out
}
