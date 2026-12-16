<!-- Pulls its content toward the pointer while the pointer is within
  `radius` px of its centre, `strength` of the way. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MagnetProps } from "./props"
  import "@dither-ui/kit/engine/Magnet.css"

  let { strength = 0.4, radius = 200, class: className, children }: MagnetProps = $props()

  let el: HTMLDivElement | undefined
  let inner: HTMLDivElement | undefined

  onMount(() => {
    if (pixelPrefersReducedMotion()) return
    const onMove = (e: PointerEvent) => {
      const box = el?.getBoundingClientRect()
      const it = inner
      if (!box || !it) return
      const dx = e.clientX - (box.left + box.width / 2)
      const dy = e.clientY - (box.top + box.height / 2)
      if (Math.hypot(dx, dy) < radius) {
        it.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`
      } else {
        it.style.transform = "translate(0, 0)"
      }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  })
</script>

<div bind:this={el} class={cn("inline-block", className)}>
  <div bind:this={inner} class="dither-magnet-inner">{@render children?.()}</div>
</div>
