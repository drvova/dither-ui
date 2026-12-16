<!-- A chart's tooltip, over its print: the values at the index under the
  pointer, gliding between points and fading in and out. Once it can show (a
  script runs), the values are the tooltip's: the print's marks show none of
  their own. -->
<script lang="ts" module>
  import type { TooltipVariant } from "./props"

  const VARIANT: Record<TooltipVariant, string> = {
    default: "bg-popover",
    "frosted-glass": "bg-popover/70 backdrop-blur-sm",
  }
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { rgb } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Presence from "../runtime/Presence.svelte"
  import type { TooltipProps } from "./props"
  import { useCommonChart } from "./runtime/common-context"
  import { chartLayer } from "./runtime/layers.svelte"
  import "@dither-ui/kit/engine/Tooltip.css"

  let { labelKey, valueFormatter, variant = "default" }: TooltipProps = $props()

  const chart = useCommonChart()
  onMount(() => {
    chart.showsTooltip(true)
    return () => chart.showsTooltip(false)
  })
  const show = $derived(chart.ready && chart.hoverIndex != null)

  // The last hovered index, so the card keeps its content while fading out.
  let last = 0
  const index = $derived((last = chart.hoverIndex ?? last))
  const heading = $derived(chart.heading(index, labelKey))
  const items = $derived(chart.itemsAt(index))

  chartLayer("dom", card)
</script>

{#snippet card()}
  <Presence when={show && items.length > 0} name="dk-tooltip">
    {#snippet children(attach)}
      <div
        {@attach attach}
        class={cn(
          "dk-tooltip-card pointer-events-none absolute z-10 rounded-md border px-2 py-1 shadow-sm",
          VARIANT[variant],
        )}
        style={`transform: translate(-50%, -115%); top: ${chart.tooltipTop}px; left: ${chart.tooltipLeft}px`}
      >
        {#if heading}<div class="mb-0.5 font-mono text-[10px] text-muted-foreground">{heading}</div>{/if}<div
          class="flex flex-col gap-0.5"
        >
          {#each items as item, i (i)}
            <div
              class="flex items-center gap-1.5 font-mono text-[11px] text-popover-foreground tabular-nums"
              style={`opacity: ${item.dimmed ? 0.4 : 1}`}
            >
              <span class="size-2 rounded-[1px]" style={`background-color: ${rgb(item.seed.fill)}`}></span><span
                class="text-muted-foreground">{item.label}</span
              ><span class="ml-auto pl-2 text-foreground"
                >{valueFormatter ? valueFormatter(item.value, item.name) : item.value.toLocaleString()}</span
              >
            </div>
          {/each}
        </div>
      </div>
    {/snippet}
  </Presence>
{/snippet}
