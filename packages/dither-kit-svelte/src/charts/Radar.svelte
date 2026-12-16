<!-- A radar chart's series: registers its texture with the chart, which
  prints the polygon. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onDestroy, untrack } from "svelte"
  import type { RadarProps } from "./props"
  import { chartLayer } from "./runtime/layers.svelte"
  import { usePolarPart } from "./runtime/polar-context.svelte"

  let { dataKey, variant = "gradient" }: RadarProps = $props()

  const ctx = usePolarPart("Radar", "radar")

  // svelte-ignore state_referenced_locally
  if (import.meta.env.DEV && !ctx.config[dataKey]) {
    console.warn(
      `<Radar dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a colour and label.`,
    )
  }

  // Registered as it is made, a server render's print included; a new key
  // leaves the old one.
  let registered = untrack(() => dataKey)
  untrack(() => ctx.registerVariant(dataKey, variant))
  $effect.pre(() => {
    const key = dataKey
    const next = variant
    untrack(() => {
      if (key !== registered) ctx.unregisterVariant(registered)
      registered = key
      ctx.registerVariant(key, next)
    })
  })
  onDestroy(() => ctx.unregisterVariant(registered))

  // The polygon is the root's print; this part only registers the series.
  chartLayer("front", mark)
</script>

{#snippet mark()}
  <g></g>
{/snippet}
