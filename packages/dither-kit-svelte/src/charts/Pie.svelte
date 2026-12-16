<!-- A pie chart's series: registers its texture with the chart, which
  prints the slices. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { onDestroy, untrack } from "svelte"
  import type { PieProps } from "./props"
  import { chartLayer } from "./runtime/layers.svelte"
  import { usePolarPart } from "./runtime/polar-context.svelte"

  let { variant = "gradient" }: PieProps = $props()

  const ctx = usePolarPart("Pie", "pie")

  // Registered as it is made, a server render's print included.
  untrack(() => ctx.registerVariant("*", variant))
  $effect.pre(() => {
    const next = variant
    untrack(() => ctx.registerVariant("*", next))
  })
  onDestroy(() => ctx.unregisterVariant("*"))

  // Slices are the root's print; this part only registers the variant.
  chartLayer("front", mark)
</script>

{#snippet mark()}
  <g></g>
{/snippet}
