<!-- A line that drifts on forever and is pushed along by the page's scroll,
  in CSS (`ScrollVelocity.css`): the drift is an animation over a quarter of
  the track at `baseSpeed`, which the kit clock holds when directed, and the
  push a second one on the page's scroll timeline, where the browser has
  one. Its width is read once, and again when it changes; reduced motion
  holds it still. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ScrollVelocityProps } from "./props"
  import "@dither-ui/kit/engine/ScrollVelocity.css"

  let { text = "DITHER · UI · TOOLKIT · ", baseSpeed = 60, class: className }: ScrollVelocityProps = $props()

  // Four identical quarters: the drift and the push each wrap by a quarter,
  // seamlessly, and together leave half the track on show.
  const repeated = $derived(Array.from({ length: 8 }, () => text))
  let track: HTMLDivElement | undefined = $state()

  /** A drift over a quarter of the track, at the speed asked. */
  function measure(speed: number) {
    const el = track
    if (!el) return
    const quarter = el.scrollWidth / 4 || 1
    el.style.setProperty("--dk-sv-drift", `${(quarter / Math.max(1, speed)).toFixed(3)}s`)
  }

  // Measured once mounted, and again at a new speed.
  $effect(() => measure(baseSpeed))
  onMount(() => {
    if (typeof ResizeObserver === "undefined" || !track) return
    const ro = new ResizeObserver(() => measure(baseSpeed))
    ro.observe(track)
    return () => ro.disconnect()
  })
</script>

<div class={cn("overflow-hidden whitespace-nowrap", className)} aria-label={text}>
  <div class="dk-sv-push inline-flex" aria-hidden="true">
    <div bind:this={track} class="dk-sv-track inline-flex">
      {#each repeated as t, i (i)}<span class="pr-6">{t}</span>{/each}
    </div>
  </div>
</div>
