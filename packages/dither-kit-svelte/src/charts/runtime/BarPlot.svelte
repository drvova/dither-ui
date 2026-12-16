<!-- The bar chart's print. Each category owns a band; grouped series split
  it into side-by-side bars, stacked series share its full width and pile in
  y. Every bar is its own print (`engine/chart-svg.ts`) in a mark that grows
  from its base in a staggered left-to-right wave, fades while another is
  under the pointer, and shows its value. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onMount } from "svelte"
  import { barTargets, blankPrint, headingOf, paintBars, printMarkup } from "@dither-ui/kit/engine/chart-svg.ts"
  import { backingSize, prefersReducedMotion } from "@dither-ui/kit/engine/dither-paint.ts"
  import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
  import { useChart } from "./chart-context.svelte"
  import Cells from "./Cells.svelte"
  import PlotFrame from "./PlotFrame.svelte"
  import { spokenValue } from "@dither-ui/kit/engine/chart-marks.ts"

  const ctx = useChart()
  const backing = $derived(backingSize(ctx.plot.width, ctx.plot.height, ctx.cell))
  const print = $derived.by(() => {
    const { frame, owner } = blankPrint(backing.cols, backing.rows)
    const bars = paintBars(frame, ctx, barTargets(ctx, backing.rows), owner)
    const inks = printMarkup(frame, owner, ctx.dataLength * ctx.configKeys.length)
    return bars.map((bar) => ({ ...bar, inks: inks[bar.index * ctx.configKeys.length + bar.si] ?? "" }))
  })
  // The wave: a bar starts `stagger` of the run later across the chart and
  // grows over the rest of it.
  const timing = (i: number) => {
    const st = clamp01(Math.min(0.9, ctx.stagger))
    const start = ctx.dataLength > 1 ? (i / (ctx.dataLength - 1)) * st : 0
    return (
      `--dk-bar-delay: ${Math.round(ctx.animationDelay + start * ctx.animationDuration)}ms; ` +
      `--dk-bar-duration: ${Math.max(1, Math.round((1 - st) * ctx.animationDuration))}ms`
    )
  }
  onMount(() => {
    if (!ctx.animate || prefersReducedMotion()) ctx.markEntranceDone()
  })
  const last = $derived(ctx.dataLength - 1)
</script>

<PlotFrame chart={ctx}>
  <g class="dk-chart-bars">
    {#each print as bar, b (b)}
      {@const slot = ctx.barSlot(bar.index, bar.si, ctx.configKeys.length)}
      {@const value = ctx.data[bar.index]?.[bar.key]}
      {@const band = ctx.bands[bar.key]?.[bar.index] ?? [0, 0]}
      {@const top = Math.min(ctx.y(band[1]), ctx.y(band[0]))}
      <g
        class="dk-chart-bar dk-chart-mark"
        role="img"
        aria-label={`${headingOf(ctx.data[bar.index], ctx.configKeys, bar.index)}: ${ctx.common.labelOf(bar.key)} ${spokenValue(value)}`}
      >
        <g
          class="dk-chart-grow"
          style={timing(bar.index)}
          onanimationend={(e) => e.target === e.currentTarget && bar.index === last && ctx.markEntranceDone()}
        >
          <g class="dk-chart-fill">
            <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
              <g>{@html bar.inks}</g>
            </Cells>
          </g>
        </g>
        <rect
          x={slot.x}
          y={top}
          width={slot.width}
          height={Math.max(4, Math.abs(ctx.y(band[0]) - ctx.y(band[1])))}
          fill="transparent"
        />
        <text class="dk-chart-value dk-chart-reveal" x={slot.x + slot.width / 2} y={top - 4} text-anchor="middle">
          {spokenValue(value)}
        </text>
      </g>
    {/each}
  </g>
</PlotFrame>
