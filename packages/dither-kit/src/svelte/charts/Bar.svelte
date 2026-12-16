<!-- A bar chart's series: registers how it prints with the chart, which
  prints its bars, and holds its markers and, when clickable, the bars that
  select it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onDestroy, untrack } from "svelte"
  import type { BarProps } from "./props"
  import { useChartPart } from "./runtime/chart-context.svelte"
  import { chartLayer } from "./runtime/layers.svelte"
  import SeriesScope from "./runtime/SeriesScope.svelte"

  let { dataKey, variant = "gradient", strokeVariant = "solid", isClickable = false, opacity = 1, children }: BarProps =
    $props()

  const ctx = useChartPart("Bar", "bar")

  // svelte-ignore state_referenced_locally
  if (import.meta.env.DEV && !ctx.config[dataKey]) {
    console.warn(
      `<Bar dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a colour and label.`,
    )
  }

  // Registered as it is made, a server render's print included.
  const spec = () => ({ dataKey, kind: "bar" as const, variant, strokeVariant, opacity })
  untrack(() => ctx.registerSeries(spec()))
  $effect.pre(() => {
    const next = spec()
    untrack(() => ctx.registerSeries(next))
  })
  onDestroy(() => ctx.unregisterSeries(dataKey))

  const series = {
    get dataKey() {
      return dataKey
    },
    get seed() {
      return ctx.seedOf(dataKey)
    },
    get dimmed() {
      return ctx.selectedDataKey !== null && ctx.selectedDataKey !== dataKey
    },
  }

  const band = $derived(ctx.bands[dataKey])
  const si = $derived(ctx.configKeys.indexOf(dataKey))
  const rects = $derived.by(() => {
    const b = band
    if (!isClickable || !b) return []
    const n = ctx.configKeys.length
    return b.map((pt, i) => {
      const slot = ctx.barSlot(i, si, n)
      const top = ctx.y(pt[1])
      const base = ctx.y(pt[0])
      return { x: slot.x, y: Math.min(top, base), width: slot.width, height: Math.abs(base - top) }
    })
  })

  function onclick() {
    ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey)
  }
  chartLayer("front", content)
</script>

{#snippet content()}
  {#if ctx.ready && band}
    <g>
      {#each rects as r, i (i)}
        <!-- The pointer's way to select a series; the keyboard's is a clickable
          `<Legend>`'s buttons. -->
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <rect x={r.x} y={r.y} width={r.width} height={r.height} fill="transparent" style="cursor: pointer" {onclick} />
      {/each}
      <SeriesScope {series}>{@render children?.()}</SeriesScope>
    </g>
  {/if}
{/snippet}
