<!-- A frame that plays no other frames: its chart, or its widget. What a
  reel's clip shows (a clip is never a reel), and what `FrameRenderer` shows
  for every frame but a reel. `canvas`: on the Studio's canvas a chart is a
  region of its own, so a press on it is the chart's and a frame's drag
  starts from around it. -->
<script lang="ts">
  import type { Artboard } from "@/entities/artboard"
  import ChartRenderer from "./ChartRenderer.svelte"
  import WidgetRenderer from "./WidgetRenderer.svelte"

  let { artboard, canvas = false }: { artboard: Artboard; canvas?: boolean } = $props()
  const still = $derived(artboard.widget && artboard.widget.kind !== "reel" ? artboard.widget : null)
</script>

{#if !artboard.widget}<div data-canvas-interactive={canvas ? "" : undefined} class="h-full">
    <ChartRenderer chart={artboard.chart} />
  </div>{:else if still}<WidgetRenderer widget={still} artboardId={artboard.id} />{/if}
