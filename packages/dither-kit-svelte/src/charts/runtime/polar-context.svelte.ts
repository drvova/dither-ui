// Svelte's binding of the polar chart context (`engine/chart-types.ts`
// holds the types): the context, its boundary guards and the controller a
// polar root builds. The Solid layer's `runtime/polar-context.ts`, in runes.

import { getContext, setContext, untrack } from "svelte"
import type {
  ChartConfig,
  CommonChart,
  Dimensions,
  Margins,
  PolarChartContextValue,
  TooltipItem,
} from "@dither-ui/kit/engine/chart-types.ts"
import type { BloomInput, EasingInput, VariantInput } from "@dither-ui/kit/engine/dither-paint.ts"
import { type Seed, seedFromColor } from "@dither-ui/kit/engine/palette.ts"
import { pieSlices, radarAxes } from "@dither-ui/kit/engine/polar.ts"
import { useVariantMatrix } from "../../runtime/screen.svelte"
import { onChange } from "../../runtime/surface.svelte"

type Row = Record<string, unknown>

const POLAR = Symbol("dither-polar-chart")

const ROOT_OF: Record<string, string> = {
  pie: "<PieChart />",
  radar: "<RadarChart />",
}

export function providePolarChart(ctx: PolarChartContextValue): void {
  setContext(POLAR, ctx)
}

export function usePolarChart(): PolarChartContextValue {
  const ctx = getContext<PolarChartContextValue | undefined>(POLAR)
  if (!ctx) throw new Error("Polar chart parts must be used within a polar chart root.")
  return ctx
}

/** Boundary guard for polar parts (`<Pie>`, `<Radar>`). */
export function usePolarPart(part: string, kind: "pie" | "radar"): PolarChartContextValue {
  const ctx = getContext<PolarChartContextValue | undefined>(POLAR)
  if (!ctx) throw new Error(`<${part} /> must be used within ${ROOT_OF[kind]}.`)
  if (ctx.chartType !== kind) {
    throw new Error(`<${part} /> is not valid inside ${ROOT_OF[ctx.chartType]} — it belongs in ${ROOT_OF[kind]}.`)
  }
  return ctx
}

export type PolarControllerInput = {
  chartType: "pie" | "radar"
  data: () => Row[]
  config: () => ChartConfig
  dataKey: () => string
  nameKey: () => string
  innerRadiusRatio: () => number
  dimensions: () => Dimensions
  margins: () => Margins
  animate: () => boolean
  animationDuration: () => number
  animationDelay: () => number
  easing: () => EasingInput
  hoverLift: () => boolean
  cell: () => number
  popOut: () => number
  rimWidth: () => number
  falloff: () => number
  hoverStrength: () => number
  dimOpacity: () => number
  startAngle: () => number
  rings: () => number
  replayToken: () => number
  bloom: () => BloomInput
  bloomOnHover: () => boolean
  precompiled: () => string | undefined
  /** Read once, at mount. */
  defaultSelectedDataKey: () => string | null
  onSelectionChange?: (key: string | null) => void
}

export function usePolarController(input: PolarControllerInput): PolarChartContextValue {
  let selectedDataKey = $state<string | null>(untrack(input.defaultSelectedDataKey))
  let focusDataKey = $state<string | null>(null)
  let hoverIndex = $state<number | null>(null)
  let cursorX = $state(0)
  let cursorY = $state(0)
  let isMouseInChart = $state(false)
  let variants = $state.raw<Record<string, VariantInput>>({})
  let tooltip = $state(false)

  let revision = $state(0)
  onChange(
    () => [input.data(), input.replayToken()],
    () => {
      revision += 1
    },
  )

  const configKeys = $derived(Object.keys(input.config()))
  const plotWidth = $derived(Math.max(0, input.dimensions().width - input.margins().left - input.margins().right))
  const plotHeight = $derived(Math.max(0, input.dimensions().height - input.margins().top - input.margins().bottom))
  const ready = $derived(plotWidth > 0 && plotHeight > 0)
  const pad = input.chartType === "radar" ? 20 : 6
  const outerRadius = $derived(Math.max(0, Math.min(plotWidth, plotHeight) / 2 - pad))
  const innerRadius = $derived(input.chartType === "pie" ? outerRadius * input.innerRadiusRatio() : 0)

  const seedOf = (key: string): Seed => seedFromColor(input.config()[key]?.color ?? "grey")
  const matrixOf = useVariantMatrix()
  const variantOf = (key: string): VariantInput => variants[key] ?? variants["*"] ?? "gradient"
  const registerVariant = (key: string, variant: VariantInput) => {
    if (variants[key] === variant) return
    variants = { ...variants, [key]: variant }
  }
  const unregisterVariant = (key: string) => {
    if (!(key in variants)) return
    const next = { ...variants }
    delete next[key]
    variants = next
  }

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
  const setCursor = (px: number, py: number) => {
    cursorX = px
    cursorY = py
  }
  const setMouseInChart = (over: boolean) => {
    isMouseInChart = over
  }

  const pie = $derived(
    input.chartType === "pie" ? pieSlices(input.data(), input.dataKey(), input.nameKey(), input.startAngle()) : null,
  )
  const radar = $derived.by(() => {
    if (input.chartType !== "radar") return null
    let max = 0
    for (const row of input.data()) {
      for (const key of configKeys) {
        const v = Number(row[key]) || 0
        if (v > max) max = v
      }
    }
    return { axes: radarAxes(input.data(), input.nameKey()), max: max || 1 }
  })

  const common: CommonChart = {
    get names() {
      return input.chartType === "pie" && pie ? pie.map((s) => s.name) : configKeys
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
      return Math.max(input.margins().top + 44, cursorY)
    },
    heading: (i: number) => (input.chartType === "pie" ? (pie?.[i]?.name ?? null) : (radar?.axes[i]?.label ?? null)),
    itemsAt: (i: number): TooltipItem[] => {
      const emphasis = selectedDataKey ?? focusDataKey
      if (input.chartType === "pie") {
        const s = pie?.[i]
        if (!s) return []
        return [
          {
            name: s.name,
            label: input.config()[s.name]?.label ?? s.name,
            value: s.value,
            seed: seedOf(s.name),
            dimmed: emphasis !== null && emphasis !== s.name,
          },
        ]
      }
      return configKeys.map((name) => {
        const raw = input.data()[i]?.[name]
        return {
          name,
          label: input.config()[name]?.label ?? name,
          value: typeof raw === "number" ? raw : 0,
          seed: seedOf(name),
          dimmed: emphasis !== null && emphasis !== name,
        }
      })
    },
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
    get ready() {
      return ready
    },
    get plot() {
      return { width: plotWidth, height: plotHeight }
    },
    get margins() {
      return input.margins()
    },
    get center() {
      return { x: plotWidth / 2, y: plotHeight / 2 }
    },
    get outerRadius() {
      return outerRadius
    },
    get innerRadius() {
      return innerRadius
    },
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
    get hoverLift() {
      return input.hoverLift()
    },
    get cell() {
      return input.cell()
    },
    get popOut() {
      return input.popOut()
    },
    get rimWidth() {
      return input.rimWidth()
    },
    get falloff() {
      return input.falloff()
    },
    get hoverStrength() {
      return input.hoverStrength()
    },
    get dimOpacity() {
      return input.dimOpacity()
    },
    get startAngle() {
      return input.startAngle()
    },
    get rings() {
      return input.rings()
    },
    get revision() {
      return revision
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
    seedOf,
    matrixOf,
    variantOf,
    registerVariant,
    unregisterVariant,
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
    setCursor,
    get isMouseInChart() {
      return isMouseInChart
    },
    setMouseInChart,
    get pie() {
      return pie
    },
    get radar() {
      return radar
    },
    common,
  }
}
