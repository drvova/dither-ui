<!-- A plain numeric series as a small area chart, no margins. Interactive,
  the pointer scrubs it with the chart's own crosshair and it is a slider
  too: focus it and the arrow keys step through the points (Home and End to
  the ends, Escape or leaving clears). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Area from "./Area.svelte"
  import AreaChart from "./AreaChart.svelte"
  import type { SparklineProps } from "./props"

  let {
    data,
    color,
    variant = "gradient",
    seed,
    markerIndex = null,
    interactive = false,
    label = "Series",
    hoverLift = true,
    sparkles = true,
    hovered = false,
    bloomOnHover = false,
    class: className,
    onHoverChange,
    bloom = "off",
    animate = false,
  }: SparklineProps = $props()

  // The point the keyboard picked: the chart marks it like a hover.
  let keyed = $state<number | null>(null)
  const pick = (i: number | null) => {
    keyed = i
    onHoverChange?.(i)
  }
  function onKey(e: KeyboardEvent) {
    const last = data.length - 1
    if (last < 0) return
    const at = keyed ?? last
    const step: Record<string, number | null> = {
      ArrowLeft: Math.max(0, at - 1),
      ArrowDown: Math.max(0, at - 1),
      ArrowRight: Math.min(last, at + 1),
      ArrowUp: Math.min(last, at + 1),
      Home: 0,
      End: last,
      Escape: null,
    }
    if (!(e.key in step)) return
    e.preventDefault()
    pick(step[e.key] ?? null)
  }
  /** A point as a screen reader says it: the value, two decimals at most. */
  const spoken = (v: number | undefined) =>
    v === undefined ? "" : v.toLocaleString("en-US", { maximumFractionDigits: 2 })
  const onBlur = () => {
    if (keyed !== null) pick(null)
  }

  const rows = $derived(data.map((v) => ({ v })))
  const config = $derived({ v: { color } })
  const now = $derived(keyed ?? data.length - 1)
</script>

<AreaChart
  data={rows}
  {config}
  {interactive}
  {hoverLift}
  {sparkles}
  onHoverChange={(index: number | null) => onHoverChange?.(index)}
  {animate}
  {seed}
  markerIndex={keyed ?? markerIndex}
  {hovered}
  {bloom}
  {bloomOnHover}
  margins={{ top: 0, right: 0, bottom: 0, left: 0 }}
  class={cn(interactive && "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
  tabindex={interactive ? 0 : undefined}
  role={interactive ? "slider" : undefined}
  aria-label={interactive ? label : undefined}
  aria-valuemin={interactive ? 0 : undefined}
  aria-valuemax={interactive ? data.length - 1 : undefined}
  aria-valuenow={interactive ? now : undefined}
  aria-valuetext={interactive ? spoken(data[now]) : undefined}
  onkeydown={(e) => interactive && onKey(e)}
  onblur={() => interactive && onBlur()}
>
  <Area dataKey="v" {variant} />
</AreaChart>
