<!-- A series' points: a dot each, fading in after the entrance. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { dotPaint } from "@dither-ui/kit/engine/dot-paint.ts"
  import type { DotProps } from "./props"
  import { useChart } from "./runtime/chart-context.svelte"
  import { useSeries } from "./runtime/series-context"

  let { variant = "border", r = 2 }: DotProps = $props()

  const ctx = useChart()
  const series = useSeries("Dot")
  const band = $derived(ctx.bands[series.dataKey])
  const paint = $derived(dotPaint(variant, series.seed))
</script>

{#if ctx.ready && band}
  <g class="dk-chart-after">
    {#each band as pt, i (i)}
      <circle
        fill={paint.fill}
        stroke={paint.stroke}
        stroke-width={paint.strokeWidth}
        cx={ctx.xCenter(i) ?? 0}
        cy={ctx.y(pt[1])}
        {r}
      />
    {/each}
  </g>
{/if}
