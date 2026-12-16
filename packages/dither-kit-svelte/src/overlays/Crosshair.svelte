<!-- Two hairlines that cross at the pointer over its content, shown while
  the pointer moves over it. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CrosshairProps } from "./props"

  let { color = "#7CFF67", thickness = 1, class: className, children }: CrosshairProps = $props()

  let area: HTMLDivElement | undefined = $state()
  let x = $state(-99)
  let y = $state(-99)
  let shown = $state(false)

  function onMove(e: PointerEvent) {
    const r = area?.getBoundingClientRect()
    if (!r) return
    x = e.clientX - r.left
    y = e.clientY - r.top
    shown = true
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions --><div
  bind:this={area}
  class={cn("relative overflow-hidden", className)}
  onpointermove={onMove}
  onpointerleave={() => (shown = false)}
  >{@render children?.()}<div
    class="pointer-events-none absolute inset-y-0"
    style="left: {x}px; width: {thickness}px; background: {color}; opacity: {shown ? 0.8 : 0}"
    aria-hidden="true"
  ></div><div
    class="pointer-events-none absolute inset-x-0"
    style="top: {y}px; height: {thickness}px; background: {color}; opacity: {shown ? 0.8 : 0}"
    aria-hidden="true"
  ></div></div
>
