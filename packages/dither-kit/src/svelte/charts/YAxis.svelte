<!-- A cartesian chart's y axis: a label a tick of its scale. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { YAxisProps } from "./props"
  import { useChartPart } from "./runtime/chart-context.svelte"
  import { chartLayer } from "./runtime/layers.svelte"

  let { tickFormatter, tickCount = 4, tickMargin = 8 }: YAxisProps = $props()

  const ctx = useChartPart("YAxis")
  chartLayer("front", axis)
</script>

{#snippet axis()}
  {#if ctx.ready}
    <g class="fill-current font-mono text-[10px] text-muted-foreground">
      {#each ctx.y.ticks(tickCount) as t, i (i)}
        <text x={-tickMargin} y={ctx.y(t)} text-anchor="end" dominant-baseline="central" fill="currentColor"
          >{tickFormatter ? tickFormatter(t) : t}</text
        >
      {/each}
    </g>
  {/if}
{/snippet}
