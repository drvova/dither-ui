<!-- A turning target of four corners in `color` that stands on the pointer
  over the area and fades as it leaves. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { TargetCursorProps } from "./props"
  import "@dither-ui/kit/engine/TargetCursor.css"

  let { color = "#7CFF67", size = 36, class: className, children }: TargetCursorProps = $props()

  let area: HTMLDivElement | undefined
  let x = $state(-99)
  let y = $state(-99)
  let on = $state(false)

  function onMove(e: PointerEvent) {
    const r = area?.getBoundingClientRect()
    if (!r) return
    x = e.clientX - r.left
    y = e.clientY - r.top
    on = true
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={area}
  class={cn("dk-target-cursor relative overflow-hidden", className)}
  onpointermove={onMove}
  onpointerleave={() => (on = false)}
>{@render children?.()}<div
    class="dither-target pointer-events-none absolute left-0 top-0"
    style:width={`${size}px`}
    style:height={`${size}px`}
    style:transform={`translate(${x}px, ${y}px) translate(-50%, -50%)`}
    style:opacity={on ? 1 : 0}
    style:color
    aria-hidden="true"
  ><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span
      class="corner br"
    ></span></div></div>
