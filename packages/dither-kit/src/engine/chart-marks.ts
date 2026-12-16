// What the area and line chart's print derives from its context, beside the
// paint (`chart-svg.ts`): the live edge's stars and motion, a wink's
// period, and the marks' markup, and a value as a mark speaks it.
// Framework-free: every layer's chart plot binds these.

import type { ChartContextValue } from "./chart-types"
import { crosshairAt, escapeXml, headingOf, type Star, type Surface } from "./chart-svg"
import { effectFromSeed, mulberry32, sparklesFromSeed } from "./dither-paint"

/** A value as a mark shows it. */
export const spokenValue = (v: unknown) =>
  typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : String(v ?? "")

/** The edge motion with no seed: steady, no drift, a light twinkle. */
const STILL_EDGE = {
  driftX: 0,
  driftY: 0,
  gravity: 0,
  twinkleAmt: 1,
  twinkleFreq: 0.35,
  trail: 0,
  spread: 1,
  flow: 1,
  burst: 0.6,
  brightBase: 0.7,
  speed: 1,
}

type Plotted = Pick<
  ChartContextValue,
  | "configKeys"
  | "seed"
  | "effect"
  | "dataLength"
  | "sparkleDensity"
  | "sparkleSpeed"
  | "data"
  | "xCenter"
  | "plot"
  | "crosshair"
  | "markerIndex"
  | "common"
  | "seedOf"
>

/** The live edge's key: a dedicated `effect` seed pins its motion, else the
 * master seed. */
export const chartEdgeKey = (ctx: Plotted) => ctx.effect ?? ctx.seed

/** The live edge's motion: from its key, else the still default. */
export function chartEdge(ctx: Plotted) {
  const s = chartEdgeKey(ctx)
  return s !== undefined ? effectFromSeed(s) : STILL_EDGE
}

/** Where the stars sit along each series' edge. */
export function chartStars(ctx: Plotted, cols: number): Star[] {
  const out: Star[] = []
  const per = Math.max(1, Math.round((cols / 14) * ctx.sparkleDensity))
  ctx.configKeys.forEach((key, k) => {
    for (let i = 0; i < per; i++) {
      if (ctx.seed !== undefined) {
        const rand = mulberry32(ctx.seed ^ (k * 7919 + i * 31 + 0x5bd1e995))
        out.push({ key, xi: Math.floor(rand() * Math.max(ctx.dataLength, 1)), depth: rand(), phase: rand() * 360 })
      } else {
        const h = i * 67 + 13 + k * 131
        out.push({
          key,
          xi: h % Math.max(ctx.dataLength, 1),
          depth: ((h * 53 + 7) % 100) / 100,
          phase: (h * 41) % 360,
        })
      }
    }
  })
  return out
}

/** A wink's period: the canvas stepped its stars every 100ms / speed and
 * waved them through a sine of `twinkleFreq` a step. */
export function chartTwinkle(ctx: Plotted, edge: { twinkleFreq: number; twinkleAmt: number }) {
  const step = 100 / Math.max(0.1, ctx.sparkleSpeed)
  const freq = ctx.seed !== undefined ? sparklesFromSeed(ctx.seed).twinkleFreq : edge.twinkleFreq
  return { half: (Math.PI / Math.max(0.01, freq)) * step, low: 1 - edge.twinkleAmt }
}

/** A mark a data index, as one markup string: its column of the plot, its
 * crosshair, its values, its words escaped. Hover is the stylesheet's;
 * `markerIndex` marks one. */
export function chartMarks(ctx: Plotted, surfaces: Record<string, Surface>, cols: number, rows: number): string {
  const n = (v: number) => +v.toFixed(2)
  const columnOf = (i: number) => {
    const at = (j: number) => ctx.xCenter(j) ?? 0
    const left = i === 0 ? 0 : (at(i - 1) + at(i)) / 2
    const right = i === ctx.dataLength - 1 ? ctx.plot.width : (at(i) + at(i + 1)) / 2
    return { left, width: Math.max(0, right - left) }
  }
  return ctx.data
    .map((row, i) => {
      const column = columnOf(i)
      const values = ctx.configKeys.map((key) => `${ctx.common.labelOf(key)} ${spokenValue(row[key])}`)
      const x = ctx.xCenter(i) ?? 0
      const right = x > ctx.plot.width * 0.6
      const cross = ctx.crosshair
        ? crosshairAt(ctx, surfaces, cols, i)
            .map(
              (c) =>
                `<rect x="${c.x}" y="${c.y}" width="1" height="${Math.max(0, rows - c.y)}" fill="${c.color}" fill-opacity="${n(c.alpha)}"/>` +
                `<rect x="${c.x - 1}" y="${c.y - 1}" width="3" height="3" fill="${c.color}"/>`,
            )
            .join("")
        : ""
      const texts = values
        .map(
          (text, k) =>
            `<text class="dk-chart-value" x="${n(x + (right ? -6 : 6))}" y="${2 + k * 12}" text-anchor="${right ? "end" : "start"}" dominant-baseline="hanging">${escapeXml(text)}</text>`,
        )
        .join("")
      const label = escapeXml(`${headingOf(row, ctx.configKeys, i)}: ${values.join(", ")}`)
      return (
        `<g class="dk-chart-mark" role="img" aria-label="${label}"${ctx.markerIndex === i ? " data-marked" : ""}>` +
        `<rect x="${n(column.left)}" width="${n(column.width)}" height="${n(ctx.plot.height)}" fill="transparent"/>` +
        `<g class="dk-chart-reveal"><svg class="dk-chart-print" width="${n(ctx.plot.width)}" height="${n(ctx.plot.height)}" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none">${cross}</svg>${texts}</g></g>`
      )
    })
    .join("")
}
