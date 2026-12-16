<!-- A cartesian chart's x axis: a label every `step` data indices, at most
  `maxTicks` of them. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { XAxisProps } from "./props"
  import { useChartPart } from "./runtime/chart-context.svelte"
  import { chartLayer } from "./runtime/layers.svelte"

  let { dataKey, tickFormatter, tickMargin = 8, maxTicks = 8 }: XAxisProps = $props()

  const ctx = useChartPart("XAxis")
  const step = $derived(Math.max(1, Math.ceil(ctx.dataLength / maxTicks)))

  function labelAt(row: unknown, i: number): string {
    const raw = dataKey ? (row as Record<string, unknown>)[dataKey] : i
    return tickFormatter ? tickFormatter(raw, i) : String(raw ?? "")
  }
  chartLayer("front", axis)
</script>

{#snippet axis()}
  {#if ctx.ready}
    <g class="fill-current font-mono text-[10px] text-muted-foreground">
      {#each ctx.data as row, i (i)}
        {#if i % step === 0}
          <text
            x={ctx.xCenter(i) ?? 0}
            y={ctx.plot.height + tickMargin}
            text-anchor="middle"
            dominant-baseline="hanging"
            fill="currentColor">{labelAt(row, i)}</text
          >
        {/if}
      {/each}
    </g>
  {/if}
{/snippet}
