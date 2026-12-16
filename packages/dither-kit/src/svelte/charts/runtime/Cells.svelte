<!-- Cells of a `cols` x `rows` backing, scaled over the whole plot the way
  the canvas was (`image-rendering: pixelated`). -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from "svelte"

  let {
    plot,
    cols,
    rows,
    children,
  }: { plot: { width: number; height: number }; cols: number; rows: number; children: Snippet } = $props()
</script>

<svg
  class="dk-chart-print"
  width={plot.width}
  height={plot.height}
  viewBox={`0 0 ${cols} ${rows}`}
  preserveAspectRatio="none"
>
  {@render children()}
</svg>
