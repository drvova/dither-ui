<!-- Reports its own box size: renders the slot in a plain block and calls
  `onResize` with `{ width, height }` whenever the box changes (first
  observation included). ResizeObserver-only: without it it simply renders
  and stays silent rather than guessing. `class` and other attrs fall
  through to the block untouched. -->
<script lang="ts">
  import { onMount } from "svelte"
  import type { MeasureProps } from "./props"

  let { onResize, children, ...rest }: MeasureProps = $props()
  let root: HTMLDivElement | undefined = $state()

  onMount(() => {
    if (typeof ResizeObserver === "undefined" || !root) return
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        onResize?.({ width: Math.round(e.contentRect.width), height: Math.round(e.contentRect.height) })
      }
    })
    ro.observe(root)
    return () => ro.disconnect()
  })
</script>

<div {...rest} bind:this={root}>{@render children?.()}</div>
