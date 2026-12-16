<!-- The area and line chart's print: each series reduced to a `[top,
  floor]` band per backing column (areas fill from their value line down to
  their floor; lines fill only a thin glow band hugging the line), as SVG
  (`engine/chart-svg.ts`), the live edge's sparkles over it, and a mark per
  data index that shows its crosshair and its values under the pointer. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onMount } from "svelte"
  import {
    blankPrint,
    cartesianSurfaces,
    paintCartesian,
    printMarkup,
    sparklesAt,
    sparklesMarkup,
  } from "@dither-ui/kit/engine/chart-svg.ts"
  import {
    backingSize,
    glyphFromSeed,
    prefersReducedMotion,
    revealFromSeed,
  } from "@dither-ui/kit/engine/dither-paint.ts"
  import { useChart } from "./chart-context.svelte"
  import Cells from "./Cells.svelte"
  import PlotFrame from "./PlotFrame.svelte"
  import { chartEdge, chartEdgeKey, chartMarks, chartStars, chartTwinkle } from "@dither-ui/kit/engine/chart-marks.ts"

  const ctx = useChart()
  const backing = $derived(backingSize(ctx.plot.width, ctx.plot.height, ctx.cell))
  const surfaces = $derived(cartesianSurfaces(ctx, backing.cols, backing.rows))
  const inks = $derived.by(() => {
    const { frame } = blankPrint(backing.cols, backing.rows)
    paintCartesian(frame, ctx, surfaces)
    return printMarkup(frame)[0]
  })

  const stars = $derived(chartStars(ctx, backing.cols))
  const edge = $derived(chartEdge(ctx))
  const sparkles = $derived.by(() => {
    if (!ctx.sparkles) return []
    const s = chartEdgeKey(ctx)
    const glyph = s !== undefined ? glyphFromSeed(s) : [{ dx: 0, dy: 0, a: 1 }]
    return sparklesAt(ctx, surfaces, stars, edge, glyph, backing.cols, backing.rows)
  })
  const twinkle = $derived(chartTwinkle(ctx, edge))

  const reverse = $derived(ctx.seed !== undefined && revealFromSeed(ctx.seed).reverse)
  onMount(() => {
    if (!ctx.animate || prefersReducedMotion()) ctx.markEntranceDone()
  })

  const marks = $derived(ctx.interactive || ctx.markerIndex !== null)
  const marked = $derived(marks ? chartMarks(ctx, surfaces, backing.cols, backing.rows) : "")
</script>

{#snippet hits()}
  {#if marks}
    <g>{@html marked}</g>
  {/if}
{/snippet}

<PlotFrame chart={ctx} marks={hits}>
  <g
    class="dk-chart-sweep"
    data-reverse={reverse ? "" : undefined}
    onanimationend={(e) => e.target === e.currentTarget && ctx.markEntranceDone()}
  >
    <g class="dk-chart-fill">
      <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
        <g>{@html inks}</g>
      </Cells>
    </g>
    {#if sparkles.length > 0}
      <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
        <g style={`--dk-twinkle: ${Math.round(twinkle.half)}ms; --dk-twinkle-low: ${twinkle.low.toFixed(3)}`}>
          {@html sparklesMarkup(sparkles, twinkle.half)}
        </g>
      </Cells>
    {/if}
  </g>
</PlotFrame>
