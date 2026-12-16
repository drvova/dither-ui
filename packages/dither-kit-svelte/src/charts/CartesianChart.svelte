<!-- A cartesian chart root (AreaChart, LineChart, BarChart hand it their
  kind): the measured size, the shared context, and pointer interaction;
  every visual is composed as children. Back chrome (grid) sits behind the
  family's print (the fill, line or bars + stars, as SVG); front chrome
  (axes, dots) and the DOM legend/tooltip layer on top. -->
<script lang="ts" module>
  import type { Margins } from "@dither-ui/kit/engine/chart-types.ts"

  const DEFAULT_MARGINS: Margins = { top: 10, right: 12, bottom: 22, left: 36 }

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
  import { precompiledSrc } from "@dither-ui/kit/engine/precompile.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CartesianChartProps } from "./props"
  import { provideChart, useChartController } from "./runtime/chart-context.svelte"
  import ChartLayers from "./runtime/ChartLayers.svelte"
  import { provideCommonChart } from "./runtime/common-context"
  import { useChartDimensions } from "./runtime/dimensions.svelte"
  import BarPlot from "./runtime/BarPlot.svelte"
  import CartesianPlot from "./runtime/CartesianPlot.svelte"
  import "@dither-ui/kit/engine/chart.css"

  let {
    chartType,
    data,
    config,
    stackType = "default",
    margins: marginsProp = {},
    class: className,
    interactive = true,
    animate = true,
    seed,
    effect,
    animationDuration,
    animationDelay,
    easing,
    sparkles = true,
    hoverLift = true,
    stagger,
    cell = 2,
    sparkleDensity,
    sparkleSpeed,
    barGap,
    barEdge,
    glowSize,
    hoverStrength,
    dimOpacity,
    crosshair = true,
    replayToken = 0,
    markerIndex = null,
    hovered = false,
    bloom,
    bloomOnHover = false,
    precompiled,
    defaultSelectedDataKey = null,
    onHoverChange,
    onSelectionChange,
    children,
    ...rest
  }: CartesianChartProps & { chartType: "area" | "line" | "bar" } = $props()

  let el = $state<HTMLDivElement>()
  const size = useChartDimensions(() => el, CHART_FALLBACK.cartesian)
  const margins = $derived<Margins>({ ...DEFAULT_MARGINS, ...marginsProp })
  const seeded = $derived(seed !== undefined ? motionFromSeed(seed) : null)
  const geo = $derived(seed !== undefined ? geometryFromSeed(seed) : null)

  // svelte-ignore state_referenced_locally
  const kind = chartType
  const ctx = useChartController({
    chartType: kind,
    data: () => data,
    config: () => config,
    stackType: () => stackType,
    dimensions: size,
    margins: () => margins,
    interactive: () => interactive,
    animate: () => animate,
    // Explicit prop > master-seed derivation > house default.
    animationDuration: () => animationDuration ?? seeded?.duration ?? 900,
    animationDelay: () => animationDelay ?? seeded?.delay ?? 0,
    easing: () =>
      easing ?? (seed !== undefined ? easingFromSeed(seed) : kind === "bar" ? "ease-out" : "ease-in-out"),
    sparkles: () => sparkles,
    hoverLift: () => hoverLift,
    stagger: () => stagger ?? seeded?.stagger ?? 0.55,
    cell: () => cell,
    sparkleDensity: () => sparkleDensity ?? seeded?.sparkleDensity ?? 1,
    sparkleSpeed: () => sparkleSpeed ?? seeded?.sparkleSpeed ?? 1,
    barGap: () => barGap ?? geo?.barGap ?? 0.28,
    barEdge: () => barEdge ?? geo?.barEdge ?? 0.18,
    glowSize: () => glowSize ?? geo?.glowSize ?? 0.16,
    hoverStrength: () => hoverStrength ?? geo?.hoverStrength ?? 1,
    dimOpacity: () => dimOpacity ?? geo?.dimOpacity ?? 0.3,
    crosshair: () => crosshair,
    replayToken: () => replayToken,
    markerIndex: () => markerIndex,
    hovered: () => hovered,
    bloom: () => bloom ?? (seed !== undefined ? bloomFromSeed(seed) : "off"),
    bloomOnHover: () => bloomOnHover,
    precompiled: () => precompiledSrc(precompiled),
    seed: () => seed,
    effect: () => effect,
    defaultSelectedDataKey: () => defaultSelectedDataKey,
    onSelectionChange: (key) => onSelectionChange?.(key),
  })
  provideChart(ctx)
  provideCommonChart(ctx.common)

  const onMove = (clientX: number) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = clientX - rect.left - margins.left
    const index = ctx.indexAtX(px)
    ctx.setHoverIndex(index)
    ctx.setCursorX(clientX - rect.left)
    onHoverChange?.(index)
  }
</script>

{#snippet plot()}
  {#if kind === "bar"}<BarPlot />{:else}<CartesianPlot />{/if}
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
    if (interactive) onMove(e.clientX)
    also(rest.onpointermove, e)
  }}
  onpointerleave={(e) => {
    ctx.setMouseInChart(false)
    ctx.setHoverIndex(null)
    onHoverChange?.(null)
    also(rest.onpointerleave, e)
  }}
>
  <ChartLayers
    width={size().width}
    height={size().height}
    transform={`translate(${margins.left},${margins.top})`}
    label={chartName(kind, ctx.configKeys.map(ctx.common.labelOf))}
    motion={{
      enter: ctx.animate,
      duration: ctx.animationDuration,
      delay: ctx.animationDelay,
      easing: ctx.easing,
      revision: ctx.revision,
      lift: ctx.hoverLift ? 0.22 * ctx.hoverStrength : 0,
      hovered: ctx.hovered,
      bloomOnHover: ctx.bloomOnHover,
      tooltip: ctx.common.tooltip,
    }}
    {plot}
    {children}
  />
</div>
