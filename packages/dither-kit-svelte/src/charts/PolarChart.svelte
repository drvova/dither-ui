<!-- A polar chart root (PieChart, RadarChart hand it their kind): the
  measured size, the shared context and pointer interaction, the family's
  print with its back decoration (the radar's frame), every other visual
  composed as children. -->
<script lang="ts" module>
  import type { Margins } from "@dither-ui/kit/engine/chart-types.ts"

  const DEFAULT_POLAR_MARGINS: Margins = { top: 22, right: 14, bottom: 14, left: 14 }

  /** Run a listener given to the root beside the root's own. */
  function also<E extends Event>(handler: unknown, e: E) {
    if (typeof handler === "function") (handler as (e: E) => void)(e)
  }
</script>

<script lang="ts">
  import { CHART_FALLBACK, chartName } from "@dither-ui/kit/engine/chart-svg.ts"
  import {
    bloomFromSeed,
    easingFromSeed,
    geometryFromSeed,
    motionFromSeed,
  } from "@dither-ui/kit/engine/dither-paint.ts"
  import { axisAtAngle, sliceAtAngle } from "@dither-ui/kit/engine/polar.ts"
  import { precompiledSrc } from "@dither-ui/kit/engine/precompile.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PolarChartProps } from "./props"
  import RadarFrame from "./RadarFrame.svelte"
  import ChartLayers from "./runtime/ChartLayers.svelte"
  import { provideCommonChart } from "./runtime/common-context"
  import { useChartDimensions } from "./runtime/dimensions.svelte"
  import PiePlot from "./runtime/PiePlot.svelte"
  import { providePolarChart, usePolarController } from "./runtime/polar-context.svelte"
  import RadarPlot from "./runtime/RadarPlot.svelte"
  import "@dither-ui/kit/engine/chart.css"

  let {
    chartType,
    data,
    config,
    dataKey = "",
    nameKey,
    innerRadius,
    rings,
    margins: marginsProp = {},
    class: className,
    animate = true,
    seed,
    animationDuration,
    animationDelay,
    easing,
    hoverLift = true,
    cell = 2,
    popOut,
    rimWidth,
    falloff,
    hoverStrength,
    dimOpacity,
    startAngle,
    replayToken = 0,
    bloom,
    bloomOnHover = false,
    precompiled,
    defaultSelectedDataKey = null,
    onSelectionChange,
    children,
    ...rest
  }: PolarChartProps & { chartType: "pie" | "radar" } = $props()

  let el = $state<HTMLDivElement>()
  const size = useChartDimensions(() => el, CHART_FALLBACK.polar)
  const margins = $derived<Margins>({ ...DEFAULT_POLAR_MARGINS, ...marginsProp })
  const seeded = $derived(seed !== undefined ? motionFromSeed(seed) : null)
  const geo = $derived(seed !== undefined ? geometryFromSeed(seed) : null)

  // svelte-ignore state_referenced_locally
  const kind = chartType
  const ctx = usePolarController({
    chartType: kind,
    data: () => data,
    config: () => config,
    dataKey: () => dataKey,
    nameKey: () => nameKey,
    innerRadiusRatio: () => innerRadius ?? geo?.innerRadius ?? 0,
    dimensions: size,
    margins: () => margins,
    animate: () => animate,
    // Explicit prop > master-seed derivation > house default.
    animationDuration: () => animationDuration ?? seeded?.duration ?? 900,
    animationDelay: () => animationDelay ?? seeded?.delay ?? 0,
    easing: () => easing ?? (seed !== undefined ? easingFromSeed(seed) : "ease-in-out"),
    hoverLift: () => hoverLift,
    cell: () => cell,
    popOut: () => popOut ?? geo?.popOut ?? 6,
    rimWidth: () => rimWidth ?? geo?.rimWidth ?? 1.4,
    falloff: () => falloff ?? geo?.falloff ?? 0.45,
    hoverStrength: () => hoverStrength ?? geo?.hoverStrength ?? 1,
    dimOpacity: () => dimOpacity ?? geo?.dimOpacity ?? 0.3,
    startAngle: () => startAngle ?? seeded?.startAngle ?? 0,
    rings: () => rings ?? geo?.rings ?? 4,
    replayToken: () => replayToken,
    bloom: () => bloom ?? (seed !== undefined ? bloomFromSeed(seed) : "off"),
    bloomOnHover: () => bloomOnHover,
    precompiled: () => precompiledSrc(precompiled),
    defaultSelectedDataKey: () => defaultSelectedDataKey,
    onSelectionChange: (key) => onSelectionChange?.(key),
  })
  providePolarChart(ctx)
  provideCommonChart(ctx.common)

  const onMove = (clientX: number, clientY: number) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = clientX - rect.left - margins.left - ctx.center.x
    const dy = clientY - rect.top - margins.top - ctx.center.y
    const angle = Math.atan2(dy, dx)
    const r = Math.hypot(dx, dy)
    if (kind === "pie" && ctx.pie) {
      const inside = r <= ctx.outerRadius && r >= ctx.innerRadius
      const i = inside ? sliceAtAngle(ctx.pie, angle) : -1
      ctx.setHoverIndex(i >= 0 ? i : null)
    } else if (ctx.radar) {
      ctx.setHoverIndex(axisAtAngle(ctx.radar.axes, angle))
    }
    ctx.setCursor(clientX - rect.left, clientY - rect.top)
  }
</script>

{#snippet plot()}
  {#if kind === "pie"}<PiePlot />{:else}<RadarPlot />{/if}
{/snippet}

{#snippet frame()}
  <RadarFrame />
{/snippet}

<div
  {...rest}
  bind:this={el}
  class={cn("relative h-full w-full", className)}
  onpointerenter={(e) => {
    ctx.setMouseInChart(true)
    also(rest.onpointerenter, e)
  }}
  onpointermove={(e) => {
    onMove(e.clientX, e.clientY)
    also(rest.onpointermove, e)
  }}
  onpointerleave={(e) => {
    ctx.setMouseInChart(false)
    ctx.setHoverIndex(null)
    also(rest.onpointerleave, e)
  }}
>
  <ChartLayers
    width={size().width}
    height={size().height}
    transform={`translate(${margins.left},${margins.top})`}
    label={chartName(kind, ctx.common.names.map(ctx.common.labelOf))}
    motion={{
      enter: ctx.animate,
      duration: ctx.animationDuration,
      delay: ctx.animationDelay,
      easing: ctx.easing,
      revision: ctx.revision,
      lift: ctx.hoverLift ? 0.22 * ctx.hoverStrength : 0,
      hovered: false,
      bloomOnHover: ctx.bloomOnHover,
      tooltip: ctx.common.tooltip,
    }}
    {plot}
    backDecoration={kind === "radar" ? frame : undefined}
    {children}
  />
</div>
