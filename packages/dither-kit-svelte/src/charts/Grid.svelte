<!-- A cartesian chart's grid, behind its print: a line a y tick, and one a
  data index when vertical. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { GridProps } from "./props"
  import { useChartPart } from "./runtime/chart-context.svelte"
  import { chartLayer } from "./runtime/layers.svelte"

  let { horizontal = true, vertical = false, strokeDasharray = "3 3", tickCount = 4 }: GridProps = $props()

  const ctx = useChartPart("Grid")
  chartLayer("back", grid)
</script>

{#snippet grid()}
  {#if ctx.ready}
    <g class="stroke-border" stroke-dasharray={strokeDasharray}>
      {#if horizontal}
        {#each ctx.y.ticks(tickCount) as t, i (i)}
          <line x1={0} x2={ctx.plot.width} y1={ctx.y(t)} y2={ctx.y(t)} />
        {/each}
      {/if}
      {#if vertical}
        {#each ctx.data as _, i (i)}
          <line x1={ctx.xCenter(i) ?? 0} x2={ctx.xCenter(i) ?? 0} y1={0} y2={ctx.plot.height} />
        {/each}
      {/if}
    </g>
  {/if}
{/snippet}
