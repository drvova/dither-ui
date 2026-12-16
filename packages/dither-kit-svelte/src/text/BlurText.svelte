<!-- Words (or letters) that blur into focus one after another the first
  time they are seen, in CSS (`BlurText.css`); reduced motion shows them at
  once. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { BlurTextProps } from "./props"
  import "@dither-ui/kit/engine/BlurText.css"

  let { text = "Blur into focus", by = "words", stagger = 90, duration = 600, class: className }: BlurTextProps =
    $props()

  const parts = $derived(by === "chars" ? [...text] : text.split(/(\s+)/))
  let el: HTMLSpanElement | undefined = $state()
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

<span bind:this={el} class={cn("inline-block", className)} aria-label={text}
  >{#each parts as p, i (i)}<span
      aria-hidden="true"
      class="dither-blur-part"
      class:shown
      style:transition-delay={`${i * stagger}ms`}
      style:transition-duration={`${duration}ms`}>{p.trim() ? p : "\u00a0"}</span
    >{/each}</span
>
