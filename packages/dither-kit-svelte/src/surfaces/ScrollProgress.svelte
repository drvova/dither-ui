<!-- Reading progress — a dithered bar riding the viewport edge (or the top
  of a positioned parent), fed by rAF-throttled scroll. It composes
  DitherProgress: one progress painter, everywhere. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DitherProgress from "./DitherProgress.svelte"
  import type { ScrollProgressProps } from "./props"

  let { attach = "viewport", edge = "top", color = "green", class: className }: ScrollProgressProps = $props()

  let value = $state(0)
  let host: HTMLDivElement | undefined

  onMount(() => {
    let raf = 0
    let scroller: HTMLElement | Window = window

    function measure() {
      raf = 0
      if (scroller instanceof Window) {
        const doc = document.documentElement
        const max = doc.scrollHeight - doc.clientHeight
        value = max > 0 ? Math.round((doc.scrollTop / max) * 100) : 0
      } else {
        const max = scroller.scrollHeight - scroller.clientHeight
        value = max > 0 ? Math.round((scroller.scrollTop / max) * 100) : 0
      }
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(measure)
    }

    if (attach === "parent") {
      let p = host?.parentElement ?? null
      while (p) {
        const o = getComputedStyle(p).overflowY
        if (o === "auto" || o === "scroll") break
        p = p.parentElement
      }
      if (p) scroller = p
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    measure()
    return () => {
      scroller.removeEventListener("scroll", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  })
</script>

<div
  bind:this={host}
  role="presentation"
  class={cn(
    attach === "viewport" ? "fixed inset-x-0 z-50" : "sticky z-10 -mb-1",
    edge === "bottom" ? "bottom-0" : "top-0",
    className,
  )}
>
  <DitherProgress {value} {color} class="h-1 w-full" />
</div>
