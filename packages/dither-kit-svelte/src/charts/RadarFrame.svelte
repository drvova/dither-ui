<!-- A radar chart's frame behind its print: its rings and spokes, the axis
  names as text; the axis under the pointer in the foreground ink. The
  radar root draws one; its ring count is the root's `rings`. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { polarX, polarY } from "@dither-ui/kit/engine/polar.ts"
  import { chartLayer } from "./runtime/layers.svelte"
  import { usePolarChart } from "./runtime/polar-context.svelte"

  const ctx = usePolarChart()
  const levels = $derived(Math.max(1, Math.round(ctx.rings)))
  const axes = $derived(ctx.radar?.axes ?? [])

  function ring(radius: number): string {
    return `${axes
      .map(
        (ax, i) =>
          `${i === 0 ? "M" : "L"}${polarX(ctx.center.x, radius, ax.angle).toFixed(
            1,
          )},${polarY(ctx.center.y, radius, ax.angle).toFixed(1)}`,
      )
      .join(" ")} Z`
  }

  const rings = $derived(Array.from({ length: levels }, (_, l) => ring((ctx.outerRadius * (l + 1)) / levels)))

  function anchorOf(angle: number): "start" | "middle" | "end" {
    if (Math.abs(Math.cos(angle)) < 0.3) return "middle"
    return Math.cos(angle) > 0 ? "start" : "end"
  }

  chartLayer("back", frame)
</script>

{#snippet frame()}
  {#if ctx.ready && ctx.radar}
    <g>
      <g class="stroke-border" fill="none">
        {#each rings as d, i (i)}<path {d} />{/each}
        {#each axes as ax, i (i)}
          <line
            x1={ctx.center.x}
            y1={ctx.center.y}
            x2={polarX(ctx.center.x, ctx.outerRadius, ax.angle)}
            y2={polarY(ctx.center.y, ctx.outerRadius, ax.angle)}
            class={ctx.hoverIndex === i ? "stroke-foreground" : undefined}
          />
        {/each}
      </g>
      <g class="font-mono text-[10px]">
        {#each axes as ax, i (i)}
          <text
            x={polarX(ctx.center.x, ctx.outerRadius + 10, ax.angle)}
            y={polarY(ctx.center.y, ctx.outerRadius + 10, ax.angle)}
            text-anchor={anchorOf(ax.angle)}
            dominant-baseline="central"
            class={ctx.hoverIndex === i ? "fill-foreground" : "fill-muted-foreground"}>{ax.label}</text
          >
        {/each}
      </g>
    </g>
  {/if}
{/snippet}
