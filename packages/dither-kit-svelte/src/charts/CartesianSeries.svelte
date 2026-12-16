<!-- A series of a cartesian chart (`Area`, `Line`): registers how it prints
  with the chart, which prints it, and holds its markers (`Dot`,
  `ActiveDot`) and, when clickable, the band that selects it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onDestroy, untrack } from "svelte"
  import type { CartesianSeriesProps } from "./props"
  import { useChartPart } from "./runtime/chart-context.svelte"
  import { chartLayer } from "./runtime/layers.svelte"
  import SeriesScope from "./runtime/SeriesScope.svelte"

  let {
    part,
    kind,
    dataKey,
    variant = "gradient",
    strokeVariant = "solid",
    isClickable = false,
    opacity = 1,
    children,
  }: CartesianSeriesProps = $props()

  // svelte-ignore state_referenced_locally
  const ctx = useChartPart(part, kind === "line" ? "line" : "area")

  // svelte-ignore state_referenced_locally
  if (import.meta.env.DEV && !ctx.config[dataKey]) {
    console.warn(
      `<${part} dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a colour and label.`,
    )
  }

  // Registered as it is made, a server render's print included.
  const spec = () => ({ dataKey, kind, variant, strokeVariant, opacity })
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
      const e = ctx.selectedDataKey ?? ctx.focusDataKey
      return e !== null && e !== dataKey
    },
  }

  const band = $derived(ctx.bands[dataKey])
  const hitPath = $derived.by(() => {
    const b = band
    if (!isClickable || !b) return null
    const parts: string[] = []
    b.forEach((pt, i) => {
      parts.push(`${i === 0 ? "M" : "L"}${ctx.xCenter(i)},${ctx.y(pt[1])}`)
    })
    for (let i = b.length - 1; i >= 0; i -= 1) {
      parts.push(`L${ctx.xCenter(i)},${ctx.y(b[i][0])}`)
    }
    return `${parts.join(" ")} Z`
  })

  function onclick() {
    if (!isClickable) return
    ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey)
  }
  chartLayer("front", content)
</script>

{#snippet content()}
  {#if ctx.ready && band}
    <g>
      {#if hitPath}
        <!-- The pointer's way to select a series; the keyboard's is a clickable
          `<Legend>`'s buttons. -->
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <path d={hitPath} fill="transparent" style="cursor: pointer" {onclick} />
      {/if}
      <SeriesScope {series}>{@render children?.()}</SeriesScope>
    </g>
  {/if}
{/snippet}
