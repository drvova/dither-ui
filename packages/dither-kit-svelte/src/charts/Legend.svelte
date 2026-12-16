<!-- A chart's key, over its print: a series (or slice) a key, by label. A
  key you can press is a button that selects its series; a plain key is a
  label, never a disabled button. The pointer or focus on a key spotlights
  its series. -->
<script lang="ts">
  import { rgb } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LegendProps } from "./props"
  import { useCommonChart } from "./runtime/common-context"
  import { chartLayer } from "./runtime/layers.svelte"

  let { isClickable = false, align = "right" }: LegendProps = $props()

  const chart = useCommonChart()

  function dimmed(name: string): boolean {
    const emphasis = chart.selectedDataKey ?? chart.focusDataKey
    return emphasis !== null && emphasis !== name
  }

  chartLayer("dom", legend)
</script>

{#snippet legend()}
  <div
    class={cn(
      "pointer-events-none absolute inset-x-0 top-0 flex flex-wrap gap-3 px-1",
      align === "right" && "justify-end",
      align === "center" && "justify-center",
      align === "left" && "justify-start",
    )}
  >
    <!-- The padding pulled back by the margin gives the button a 24px target
      without moving a pixel. -->
    {#each chart.names as name, i (i)}
      <!-- A plain key spotlights its series under the pointer, and is no
        control: a label. -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <svelte:element
        this={isClickable ? "button" : "span"}
        type={isClickable ? "button" : undefined}
        class={cn(
          "-my-1 flex items-center gap-1.5 py-1 font-mono text-[11px] text-muted-foreground transition-opacity",
          isClickable && "pointer-events-auto cursor-pointer hover:text-foreground",
          dimmed(name) && "opacity-40",
        )}
        onclick={() => isClickable && chart.selectDataKey(chart.selectedDataKey === name ? null : name)}
        onpointerenter={() => chart.setFocusDataKey(name)}
        onpointerleave={() => chart.setFocusDataKey(null)}
        onfocus={() => chart.setFocusDataKey(name)}
        onblur={() => chart.setFocusDataKey(null)}
        ><span class="size-2 rounded-[1px]" style={`background-color: ${rgb(chart.seedOf(name).fill)}`}></span>{chart.labelOf(
          name,
        )}</svelte:element
      >
    {/each}
  </div>
{/snippet}
