<!-- The pie and donut chart's print (`engine/chart-svg.ts`): each slice its
  own print in a mark that pops out under the pointer, revealed by an arc
  going round clockwise. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { blankPrint, paintPie, printMarkup, slicePath } from "@dither-ui/kit/engine/chart-svg.ts"
  import { backingSize } from "@dither-ui/kit/engine/dither-paint.ts"
  import { polarX, polarY } from "@dither-ui/kit/engine/polar.ts"
  import Cells from "./Cells.svelte"
  import PlotFrame from "./PlotFrame.svelte"
  import { spokenValue } from "@dither-ui/kit/engine/chart-marks.ts"
  import { usePolarChart } from "./polar-context.svelte"

  const ctx = usePolarChart()
  const arc = $props.id()
  const backing = $derived(backingSize(ctx.plot.width, ctx.plot.height, ctx.cell))
  const slices = $derived.by(() => {
    const pie = ctx.pie ?? []
    const { frame, owner } = blankPrint(backing.cols, backing.rows)
    paintPie(frame, ctx, owner)
    const inks = printMarkup(frame, owner, pie.length)
    const total = pie.reduce((n, s) => n + s.value, 0) || 1
    return pie.map((slice, i) => ({ ...slice, inks: inks[i], share: Math.round((slice.value / total) * 100) }))
  })
  const reach = $derived(ctx.outerRadius + ctx.popOut + 4)
  const mid = $derived((ctx.innerRadius + ctx.outerRadius) / 2)
</script>

<PlotFrame chart={ctx}>
  <mask id={arc} maskUnits="userSpaceOnUse" x={-20} y={-20} width={ctx.plot.width + 40} height={ctx.plot.height + 40}>
    <circle
      class="dk-chart-arc"
      cx={ctx.center.x}
      cy={ctx.center.y}
      r={reach / 2}
      fill="none"
      stroke="#fff"
      stroke-width={reach}
      pathLength={1}
      stroke-dasharray="1 1"
      transform={`rotate(${(((ctx.pie?.[0]?.start ?? -Math.PI / 2) * 180) / Math.PI).toFixed(3)} ${ctx.center.x} ${ctx.center.y})`}
    />
  </mask>
  <g mask={`url(#${arc})`}>
    {#each slices as slice, i (i)}
      <g
        class="dk-chart-slice dk-chart-mark"
        role="img"
        aria-label={`${ctx.common.labelOf(slice.name)}: ${spokenValue(slice.value)} (${slice.share}%)`}
        style={`--dk-pop-x: ${(Math.cos(slice.mid) * ctx.popOut).toFixed(2)}px; --dk-pop-y: ${(Math.sin(slice.mid) * ctx.popOut).toFixed(2)}px`}
      >
        <g class="dk-chart-fill">
          <Cells plot={ctx.plot} cols={backing.cols} rows={backing.rows}>
            <g>{@html slice.inks}</g>
          </Cells>
        </g>
        <path
          d={slicePath(ctx.center.x, ctx.center.y, ctx.innerRadius, ctx.outerRadius, slice.start, slice.end)}
          fill="transparent"
        />
        <text
          class="dk-chart-value dk-chart-reveal"
          x={polarX(ctx.center.x, mid, slice.mid)}
          y={polarY(ctx.center.y, mid, slice.mid)}
          text-anchor="middle"
          dominant-baseline="central"
        >
          {spokenValue(slice.value)}
        </text>
      </g>
    {/each}
  </g>
</PlotFrame>
