<!-- Content that slides in from `distance` and fades up the first time it is
  seen, in CSS (`AnimatedContent.css`); reduced motion shows it at once. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { revealOffset } from "@dither-ui/kit/engine/text-motion.ts"
  import type { AnimatedContentProps } from "./props"
  import "@dither-ui/kit/engine/AnimatedContent.css"

  let {
    distance = 40,
    direction = "vertical",
    reverse = false,
    duration = 800,
    delay = 0,
    class: className,
    children,
  }: AnimatedContentProps = $props()

  let el: HTMLDivElement | undefined = $state()
  let shown = $state(false)

  const hidden = $derived(
    direction === "horizontal"
      ? `translateX(${revealOffset(distance, reverse)})`
      : `translateY(${revealOffset(distance, reverse)})`,
  )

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
  class={cn("dither-animated-content", className)}
  style:opacity={shown ? 1 : 0}
  style:transform={shown ? "none" : hidden}
  style:transition-duration={`${duration}ms`}
  style:transition-delay={`${delay}ms`}
>
  {@render children?.()}
</div>
