<!-- Truncation with the tooltip attached only when it earns it: observes its
  own overflow (ResizeObserver, no forced reads) and, clipped, publishes the
  full text of its children as `title`. Unclipped content gets no tooltip at
  all, which is the point. Degraded engines just render the text. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { EllipsisTooltipProps } from "./props"

  let { enabled = true, as = "span", class: className, children }: EllipsisTooltipProps = $props()

  let root: HTMLElement | undefined = $state()
  let clipped = $state(false)
  let full = $state("")

  function measure() {
    const el = root
    if (!el || !enabled) {
      clipped = false
      return
    }
    full = (el.textContent || "").trim()
    clipped = el.scrollWidth > el.clientWidth + 1
  }

  onMount(() => {
    measure()
    if (typeof ResizeObserver === "undefined" || !root) return
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  })
</script>

<svelte:element this={as} bind:this={root} title={clipped ? full : undefined} class={cn("block truncate", className)}
  >{@render children?.()}</svelte:element
>
