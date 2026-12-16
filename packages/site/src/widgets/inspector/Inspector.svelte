<!-- The Studio's inspector: the frame around the selected layer's panel (its
  name, its kind, the lock), the panel itself picked by the layer's kind from
  `panels/` (a widget frame's by its widget's kind). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { editor, selectedArtboard, selectedChart, selectedLayers } from "@/entities/editor/model/store.svelte"
  import { layerSeries } from "./model/series"
  import { LAYER_PANELS } from "./panels/layer-panels"

  const ab = $derived(selectedArtboard.value)
  const chart = $derived(selectedChart.value)
  const layer = $derived(selectedLayers.value.find((l) => l.id === editor.selectedLayerId))
  const kind = $derived(layer?.kind ?? "root")
  const series = $derived(layerSeries(chart, layer))
  const Panel = $derived(LAYER_PANELS[kind])

  const locked = $derived.by(() => {
    const c = chart
    const a = ab
    if (!c || !a) return false
    switch (kind) {
      case "root":
        return a.locked
      case "series":
        return series?.locked ?? false
      case "grid":
        return c.grid.locked
      case "xAxis":
        return c.xAxis.locked
      case "yAxis":
        return c.yAxis.locked
      case "legend":
        return c.legend.locked
      case "tooltip":
        return c.tooltip.locked
      default:
        return false
    }
  })
  function unlock() {
    const c = chart
    const a = ab
    if (!c || !a) return
    switch (kind) {
      case "root":
        a.locked = false
        break
      case "series": {
        const s = series
        if (s) s.locked = false
        break
      }
      case "grid":
        c.grid.locked = false
        break
      case "xAxis":
        c.xAxis.locked = false
        break
      case "yAxis":
        c.yAxis.locked = false
        break
      case "legend":
        c.legend.locked = false
        break
      case "tooltip":
        c.tooltip.locked = false
        break
    }
  }
</script>

{#if chart && ab}<div class="flex h-full flex-col">
    <div class="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
      <span class="truncate text-[13px] font-medium text-foreground"
        >{ab.widget ? ab.name : (layer?.label ?? "Inspector")}</span
      ><span class="shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground"
        >{ab.widget?.kind ?? kind}</span
      >
    </div>
    {#if locked}<div
        class="mx-4 mt-3 flex items-center justify-between gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-[11px] text-muted-foreground"
      >
        <span class="flex items-center gap-1.5"
          ><svg viewBox="0 0 24 24" class="size-3.5 text-foreground" fill="none" stroke="currentColor" stroke-width="2"
            ><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg
          >Locked</span
        >
        <button
          type="button"
          class="rounded border border-border px-1.5 py-0.5 text-foreground transition-colors hover:bg-background"
          onclick={unlock}>Unlock</button
        >
      </div>{/if}
    <div
      class={cn("flex flex-col gap-5 overflow-y-auto p-4", locked ? "pointer-events-none select-none opacity-50" : "")}
    >
      <Panel artboard={ab} {chart} {layer} />
    </div>
  </div>{:else}<div class="flex h-full items-center justify-center px-4 text-center text-xs text-muted-foreground">
    Select an artboard to edit its properties.
  </div>{/if}
