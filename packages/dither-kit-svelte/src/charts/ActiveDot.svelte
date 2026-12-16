<!-- A series' point under the pointer, once the entrance is done: a dot in
  a soft halo of the series' line colour. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { dotPaint } from "@dither-ui/kit/engine/dot-paint.ts"
  import { rgb } from "@dither-ui/kit/engine/palette.ts"
  import type { ActiveDotProps } from "./props"
  import { useChart } from "./runtime/chart-context.svelte"
  import { useSeries } from "./runtime/series-context"

  let { variant = "colored-border", r = 3 }: ActiveDotProps = $props()

  const ctx = useChart()
  const series = useSeries("ActiveDot")
  const band = $derived(ctx.bands[series.dataKey])
  const point = $derived.by(() => {
    const b = band
    if (!ctx.ready || !b || ctx.hoverIndex == null || !ctx.entranceDone) return null
    const at = b[ctx.hoverIndex]
    if (!at) return null
    return { cx: ctx.xCenter(ctx.hoverIndex), cy: ctx.y(at[1]) }
  })
  const paint = $derived(dotPaint(variant, series.seed))
  const halo = $derived(rgb(series.seed.line, 1, 0.18))
</script>

{#if point}
  <g>
    <circle cx={point.cx} cy={point.cy} r={r + 3} fill={halo} />
    <circle cx={point.cx} cy={point.cy} {r} fill={paint.fill} stroke={paint.stroke} stroke-width={2} />
  </g>
{/if}
