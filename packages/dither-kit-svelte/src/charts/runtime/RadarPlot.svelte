<!-- The radar chart's print (`engine/chart-svg.ts`): polygon-membership
  dither scaling out of the centre, with a mark an axis that shows its
  vertices' values. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { blankPrint, paintRadar, printMarkup, radarVertices, slicePath } from "@dither-ui/kit/engine/chart-svg.ts"
  import { backingSize } from "@dither-ui/kit/engine/dither-paint.ts"
  import Cells from "./Cells.svelte"
  import PlotFrame from "./PlotFrame.svelte"
  import { spokenValue } from "@dither-ui/kit/engine/chart-marks.ts"
  import { usePolarChart } from "./polar-context.svelte"

  const TAU = Math.PI * 2

  const ctx = usePolarChart()
  const backing = $derived(backingSize(ctx.plot.width, ctx.plot.height, ctx.cell))
  const inks = $derived.by(() => {
    const { frame } = blankPrint(backing.cols, backing.rows)
    paintRadar(frame, ctx)
    return printMarkup(frame)[0]
  })
  const vertices = $derived(radarVertices(ctx, backing.cols, backing.rows))
  const axes = $derived(ctx.radar?.axes ?? [])
  const half = $derived(Math.PI / Math.max(axes.length, 1))
  const fx = $derived(ctx.plot.width / Math.max(backing.cols, 1))
  const fy = $derived(ctx.plot.height / Math.max(backing.rows, 1))
</script>

{#snippet marks()}
  {#each axes as axis, i (i)}
    {@const at = vertices.filter((v) => v.index === i)}
    <g
      class="dk-chart-mark"
      role="img"
      aria-label={`${axis.label}: ${ctx.configKeys
        .map((key) => `${ctx.common.labelOf(key)} ${spokenValue(ctx.data[i]?.[key])}`)
        .join(", ")}`}
    >
      <path
        d={slicePath(
          ctx.center.x,
          ctx.center.y,
          0,
          ctx.outerRadius + 10,
          axis.angle - half,
          Math.min(axis.angle + half, axis.angle - half + TAU),
        )}
        fill="transparent"
      />
      <g class="dk-chart-reveal">
        <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
          {#each at as v, n (n)}
            <rect
              x={v.x - 1}
              y={v.y - 1}
              width={3}
              height={3}
              fill={v.color}
              fill-opacity={v.alpha < 1 ? v.alpha : undefined}
            />
          {/each}
        </Cells>
        {#each ctx.configKeys as key, k (k)}
          <text
            class="dk-chart-value"
            x={((at[k]?.x ?? 0) + 0.5) * fx + 6}
            y={((at[k]?.y ?? 0) + 0.5) * fy + k * 12}
            dominant-baseline="central"
          >
            {`${ctx.common.labelOf(key)} ${spokenValue(ctx.data[i]?.[key])}`}
          </text>
        {/each}
      </g>
    </g>
  {/each}
{/snippet}

<PlotFrame chart={ctx} {marks}>
  <g transform={`translate(${ctx.center.x},${ctx.center.y})`}>
    <g class="dk-chart-scale">
      <g transform={`translate(${-ctx.center.x},${-ctx.center.y})`}>
        <g class="dk-chart-fill">
          <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
            <g>{@html inks}</g>
          </Cells>
        </g>
      </g>
    </g>
  </g>
</PlotFrame>
