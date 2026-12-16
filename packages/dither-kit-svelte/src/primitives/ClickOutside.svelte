<!-- Calls `onOutside` when a pointer press lands anywhere outside the
  wrapped content: dropdowns, popovers, dismissing scrims. Listens on
  `pointerdown` in the capture phase so presses inside nested scroll
  containers still count; `enabled` gates it without tearing down the node. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ClickOutsideProps } from "./props"

  let { enabled = true, class: className, onOutside, children }: ClickOutsideProps = $props()
  let root: HTMLDivElement | undefined

  function onPointerDown(event: Event) {
    if (!enabled || !root) return
    const target = event.target
    if (target instanceof Node && root.contains(target)) return
    onOutside?.(event)
  }

  onMount(() => {
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  })
</script>

<div bind:this={root} class={cn("", className)}>{@render children?.()}</div>
