// Svelte's binding of the cartesian chart context (`engine/chart-types.ts`
// holds the types): the context, its boundary guards and the controller a
// chart root builds. The Solid layer's `runtime/chart-context.ts`, in runes:
// derivations are `$derived`, interaction is `$state`, and the value is a
// plain object whose getters read them, so a part reading `ctx.ready` in its
// template or a `$derived` tracks.

import { getContext, setContext, untrack } from "svelte"
import type {
  ChartConfig,
  ChartContextValue,
  ChartType,
  CommonChart,
  Dimensions,
  Margins,
  SeriesSpec,
  TooltipItem,
} from "@dither-ui/kit/engine/chart-types.ts"
import { type BloomInput, type EasingInput } from "@dither-ui/kit/engine/dither-paint.ts"
import { type Seed, seedFromColor } from "@dither-ui/kit/engine/palette.ts"
import {
  buildBandScale,
  buildXScale,
  buildYScale,
  computeBands,
  indexAtBand,
  nearestIndex,
  type StackType,
} from "@dither-ui/kit/engine/scales.ts"
import { useVariantMatrix } from "../../runtime/screen.svelte"
import { onChange } from "../../runtime/surface.svelte"

type Row = Record<string, unknown>

const CHART = Symbol("dither-chart")

const ROOT_OF: Record<ChartType, string> = {
  area: "<AreaChart />",
  bar: "<BarChart />",
  line: "<LineChart />",
  pie: "<PieChart />",
  radar: "<RadarChart />",
}

export function provideChart(ctx: ChartContextValue): void {
  setContext(CHART, ctx)
}

/** Generic accessor for internal layers (canvas/overlay) that work for any root. */
export function useChart(): ChartContextValue {
  const ctx = getContext<ChartContextValue | undefined>(CHART)
  if (!ctx) throw new Error("Chart parts must be used within a chart root (e.g. <AreaChart />).")
  return ctx
}

/**
 * Boundary guard for a composable part. Throws a precise error when used outside
 * a root, or inside the wrong chart type: e.g. `<Bar />` placed in an area
 * chart. `kind` omitted means the part works under any root (grid, axes, ...).
 */
export function useChartPart(part: string, kind?: ChartType | ChartType[]): ChartContextValue {
  const ctx = getContext<ChartContextValue | undefined>(CHART)
  if (!ctx) {
    const where = kind ? ROOT_OF[Array.isArray(kind) ? kind[0] : kind] : "a chart root"
    throw new Error(`<${part} /> must be used within ${where}.`)
  }
  if (kind) {
    const allowed = Array.isArray(kind) ? kind : [kind]
    if (!allowed.includes(ctx.chartType)) {
      throw new Error(
        `<${part} /> is not valid inside ${ROOT_OF[ctx.chartType]} — it belongs in ${allowed
          .map((k) => ROOT_OF[k])
          .join(" or ")}.`,
      )
    }
  }
  return ctx
}

/** Reactive inputs the root feeds the controller (getters keep dep-tracking). */
export type ControllerInput = {
  chartType: ChartType
  data: () => Row[]
  config: () => ChartConfig
  stackType: () => StackType
  dimensions: () => Dimensions
  margins: () => Margins
  interactive: () => boolean
  animate: () => boolean
  animationDuration: () => number
  animationDelay: () => number
  easing: () => EasingInput
  sparkles: () => boolean
  hoverLift: () => boolean
  stagger: () => number
  cell: () => number
  sparkleDensity: () => number
  sparkleSpeed: () => number
  barGap: () => number
  barEdge: () => number
  glowSize: () => number
  hoverStrength: () => number
  dimOpacity: () => number
  crosshair: () => boolean
  replayToken: () => number
  markerIndex: () => number | null
  hovered: () => boolean
  bloom: () => BloomInput
  bloomOnHover: () => boolean
  precompiled: () => string | undefined
  seed: () => number | undefined
  effect: () => number | undefined
  /** Read once, at mount. */
  defaultSelectedDataKey: () => string | null
  onSelectionChange?: (key: string | null) => void
}

/** Builds the shared chart context. */
export function useChartController(input: ControllerInput): ChartContextValue {
  const isBar = input.chartType === "bar"

  let selectedDataKey = $state<string | null>(untrack(input.defaultSelectedDataKey))
  let focusDataKey = $state<string | null>(null)
  let hoverIndex = $state<number | null>(null)
  let cursorX = $state(0)
  let isMouseInChart = $state(false)
  let seriesSpecs = $state.raw<Record<string, SeriesSpec>>({})
  let tooltip = $state(false)

  let revision = $state(0)
  let entranceDone = $state(!untrack(input.animate))
  onChange(
    () => [input.data(), input.replayToken()],
    () => {
      revision += 1
      entranceDone = !input.animate()
    },
  )
  const markEntranceDone = () => {
    entranceDone = true
  }

  const configKeys = $derived(Object.keys(input.config()))
  const derived = $derived(computeBands(input.data(), configKeys, input.stackType()))
  const bands = $derived(derived.bands)
  const max = $derived(derived.max)

  const plotWidth = $derived(Math.max(0, input.dimensions().width - input.margins().left - input.margins().right))
  const plotHeight = $derived(Math.max(0, input.dimensions().height - input.margins().top - input.margins().bottom))
  const ready = $derived(plotWidth > 0 && plotHeight > 0)

  const xPoint = $derived(buildXScale(input.data().length, plotWidth))
  const xBand = $derived(buildBandScale(input.data().length, plotWidth, input.barGap(), input.barEdge()))
  const bandwidth = $derived(isBar ? xBand.bandwidth() : 0)
  const y = $derived(buildYScale(max, plotHeight))

  const xCenter = (i: number) => (isBar ? (xBand(i) ?? 0) + xBand.bandwidth() / 2 : (xPoint(i) ?? 0))
  const indexAtX = (px: number) =>
    isBar ? indexAtBand(px, input.data().length, plotWidth) : nearestIndex(px, input.data().length, plotWidth)
  const barSlot = (i: number, si: number, n: number) => {
    const center = xCenter(i)
    const st = input.stackType()
    const stacked = st === "stacked" || st === "percent"
    const bw = bandwidth
    if (stacked) {
      const w = bw * 0.9
      return { x: center - w / 2, width: w }
    }
    const slot = bw / Math.max(n, 1)
    return { x: center - bw / 2 + si * slot + slot * 0.08, width: slot * 0.84 }
  }

  const seedOf = (key: string): Seed => seedFromColor(input.config()[key]?.color ?? "grey")
  const matrixOf = useVariantMatrix()

  const selectDataKey = (key: string | null) => {
    selectedDataKey = key
    input.onSelectionChange?.(key)
  }
  const setFocusDataKey = (key: string | null) => {
    focusDataKey = key
  }
  const setHoverIndex = (i: number | null) => {
    hoverIndex = i
  }
  const setCursorX = (px: number) => {
    cursorX = px
  }
  const setMouseInChart = (over: boolean) => {
    isMouseInChart = over
  }
  const registerSeries = (spec: SeriesSpec) => {
    const cur = seriesSpecs[spec.dataKey]
    if (
      cur &&
      cur.kind === spec.kind &&
      cur.variant === spec.variant &&
      cur.strokeVariant === spec.strokeVariant &&
      cur.opacity === spec.opacity
    )
      return
    seriesSpecs = { ...seriesSpecs, [spec.dataKey]: spec }
  }
  const unregisterSeries = (dataKey: string) => {
    if (!(dataKey in seriesSpecs)) return
    const next = { ...seriesSpecs }
    delete next[dataKey]
    seriesSpecs = next
  }

  // The Legend/Tooltip surface: a getter facade over the same reactive state.
  const common: CommonChart = {
    get names() {
      return configKeys
    },
    labelOf: (n: string) => input.config()[n]?.label ?? n,
    seedOf,
    get selectedDataKey() {
      return selectedDataKey
    },
    selectDataKey,
    get focusDataKey() {
      return focusDataKey
    },
    setFocusDataKey,
    get hoverIndex() {
      return hoverIndex
    },
    get ready() {
      return ready
    },
    get tooltip() {
      return tooltip
    },
    showsTooltip: (on: boolean) => {
      tooltip = on
    },
    get tooltipLeft() {
      return Math.max(48, Math.min(plotWidth + input.margins().left - 48, cursorX))
    },
    get tooltipTop() {
      const floor = input.margins().top + 44
      const hi = hoverIndex
      if (hi == null) return floor
      let minY = Number.POSITIVE_INFINITY
      for (const key of configKeys) {
        const b = bands[key]?.[hi]
        if (b) minY = Math.min(minY, y(b[1]))
      }
      if (!Number.isFinite(minY)) return floor
      return Math.max(floor, input.margins().top + minY)
    },
    heading: (i: number, labelKey?: string) => (labelKey ? String(input.data()[i]?.[labelKey] ?? "") : null),
    itemsAt: (i: number): TooltipItem[] =>
      configKeys.map((name) => {
        const raw = input.data()[i]?.[name]
        const emphasis = selectedDataKey ?? focusDataKey
        return {
          name,
          label: input.config()[name]?.label ?? name,
          value: typeof raw === "number" ? raw : 0,
          seed: seedOf(name),
          dimmed: emphasis !== null && emphasis !== name,
        }
      }),
  }

  return {
    chartType: input.chartType,
    get config() {
      return input.config()
    },
    get configKeys() {
      return configKeys
    },
    get data() {
      return input.data()
    },
    get dataLength() {
      return input.data().length
    },
    get stackType() {
      return input.stackType()
    },
    get margins() {
      return input.margins()
    },
    get plot() {
      return { width: plotWidth, height: plotHeight }
    },
    get ready() {
      return ready
    },
    get interactive() {
      return input.interactive()
    },
    xCenter,
    get bandwidth() {
      return bandwidth
    },
    indexAtX,
    barSlot,
    get y() {
      return y
    },
    get bands() {
      return bands
    },
    get max() {
      return max
    },
    get selectedDataKey() {
      return selectedDataKey
    },
    selectDataKey,
    get focusDataKey() {
      return focusDataKey
    },
    setFocusDataKey,
    get hoverIndex() {
      return hoverIndex
    },
    setHoverIndex,
    get markerIndex() {
      return input.markerIndex()
    },
    get cursorX() {
      return cursorX
    },
    setCursorX,
    get isMouseInChart() {
      return isMouseInChart
    },
    setMouseInChart,
    get hovered() {
      return input.hovered()
    },
    get bloom() {
      return input.bloom()
    },
    get bloomOnHover() {
      return input.bloomOnHover()
    },
    get precompiled() {
      return input.precompiled()
    },
    get seed() {
      return input.seed()
    },
    get effect() {
      return input.effect()
    },
    get seriesSpecs() {
      return seriesSpecs
    },
    registerSeries,
    unregisterSeries,
    get animate() {
      return input.animate()
    },
    get animationDuration() {
      return input.animationDuration()
    },
    get animationDelay() {
      return input.animationDelay()
    },
    get easing() {
      return input.easing()
    },
    get sparkles() {
      return input.sparkles()
    },
    get hoverLift() {
      return input.hoverLift()
    },
    get stagger() {
      return input.stagger()
    },
    get cell() {
      return input.cell()
    },
    get sparkleDensity() {
      return input.sparkleDensity()
    },
    get sparkleSpeed() {
      return input.sparkleSpeed()
    },
    get barGap() {
      return input.barGap()
    },
    get barEdge() {
      return input.barEdge()
    },
    get glowSize() {
      return input.glowSize()
    },
    get hoverStrength() {
      return input.hoverStrength()
    },
    get dimOpacity() {
      return input.dimOpacity()
    },
    get crosshair() {
      return input.crosshair()
    },
    get revision() {
      return revision
    },
    get entranceDone() {
      return entranceDone
    },
    markEntranceDone,
    seedOf,
    matrixOf,
    common,
  }
}
