<!-- Content that fades (and, with `blur`, sharpens) in the first time it is
  seen, in CSS (`FadeContent.css`); reduced motion shows it at once. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FadeContentProps } from "./props"
  import "@dither-ui/kit/engine/FadeContent.css"

  let { duration = 1000, delay = 0, blur = false, class: className, children }: FadeContentProps = $props()

  let el: HTMLDivElement | undefined = $state()
  let shown = $state(false)

  onMount(() => {
    if (pixelPrefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      shown = true
      return
    }
    const io = new IntersectionObserver((entries) => {
      const entry = latestEntry(entries)
      if (entry?.isIntersecting) {
        shown = true
        io.disconnect()
      }
    })
    if (el) io.observe(el)
    return () => io.disconnect()
  })
</script>

<div
  bind:this={el}
  class={cn("dither-fade-content", className)}
  style:opacity={shown ? 1 : 0}
  style:filter={blur && !shown ? "blur(10px)" : "blur(0)"}
  style:transition-duration={`${duration}ms`}
  style:transition-delay={`${delay}ms`}
>
  {@render children?.()}
</div>
