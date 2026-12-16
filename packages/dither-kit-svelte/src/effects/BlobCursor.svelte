<!-- A soft blob of `color` that trails the pointer over the area, easing
  `lag` of the way each frame, and shrinks away as the pointer leaves. -->
<script lang="ts">
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import type { BlobCursorProps } from "./props"

  let { color = "#7CFF67", size = 48, lag = 0.18, class: className, children }: BlobCursorProps = $props()

  let area: HTMLDivElement | undefined = $state()
  let blob: HTMLDivElement | undefined
  let raf = 0
  const m = { x: 0, y: 0, active: false }
  const p = { x: 0, y: 0 }

  function onMove(e: PointerEvent) {
    const r = area?.getBoundingClientRect()
    if (!r) return
    m.x = e.clientX - r.left
    m.y = e.clientY - r.top
    m.active = true
  }
  function frame() {
    raf = requestAnimationFrame(frame)
    const b = blob
    if (!b) return
    p.x += (m.x - p.x) * lag
    p.y += (m.y - p.y) * lag
    b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${m.active ? 1 : 0})`
  }

  function start() {
    if (raf || pixelPrefersReducedMotion()) return
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    if (!raf) return
    cancelAnimationFrame(raf)
    raf = 0
  }

  useInviewLoop(() => area, start, stop)
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={area}
  class={cn("relative overflow-hidden", className)}
  onpointermove={onMove}
  onpointerleave={() => (m.active = false)}
>{@render children?.()}<div
    bind:this={blob}
    class="pointer-events-none absolute left-0 top-0 rounded-full blur-md"
    style="mix-blend-mode: screen; transform: scale(0)"
    style:width={`${size}px`}
    style:height={`${size}px`}
    style:background={color}
    aria-hidden="true"
  ></div></div>
