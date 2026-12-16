<!-- A reveal: its content shown through an ordered-dither mask that
  dissolves in place or travels as a front, on the kit clock (`duration`
  seconds once in view) or at a manual `progress`. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { pixelPrefersReducedMotion, styleText } from "@dither-ui/kit/engine/pixel.ts"
  import { revealPlayed, revealProgress, revealState, wipeCss, wipeStyle } from "@dither-ui/kit/engine/wipe.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherRevealProps } from "./props"
  import "@dither-ui/kit/engine/DitherReveal.css"

  let {
    progress,
    duration = 1.2,
    delay = 0,
    direction = "none",
    cell = 4,
    band = 12,
    seed,
    reverse = false,
    easing = "ease-in-out",
    restartKey,
    class: className,
    children,
    "aria-hidden": ariaHidden,
    "data-phase": dataPhase,
  }: DitherRevealProps = $props()

  let wrapRef: HTMLDivElement | undefined
  let size = $state({ width: 0, height: 0 })
  /** Seconds played so far, the delay included: a paused reveal resumes here
   * (a reveal paused in its delay waits out the rest of it). How far it has
   * played is read off it, so a new duration or delay shows at once. */
  let elapsed = $state(0)
  const played = $derived(revealPlayed(elapsed, delay, duration))
  let raf = 0
  let start = 0

  function tick(now: number) {
    raf = 0
    elapsed = (now - start) / 1000
    if (played < 1) raf = requestAnimationFrame(tick)
  }

  /** Start or resume the timed reveal (idempotent; a finished reveal stays;
   * a manual `progress` has no clock of its own to run). */
  function play() {
    if (progress !== undefined || raf || played >= 1) return
    if (isDirected()) {
      seekTo(directedTime() ?? 0)
      return
    }
    if (pixelPrefersReducedMotion()) {
      elapsed = Infinity
      return
    }
    start = performance.now() - elapsed * 1000
    raf = requestAnimationFrame(tick)
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  function seekTo(ms: number) {
    stop()
    elapsed = ms / 1000
  }

  function restart() {
    stop()
    elapsed = 0
    play()
  }

  useInviewLoop(() => wrapRef, play, stop)

  onMount(() => {
    const unseek = onSeek((ms) => (ms === null ? play() : seekTo(ms)))
    let ro: ResizeObserver | null = null
    const el = wrapRef
    if (el) {
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(([entry]) => {
          if (entry) size = { width: entry.contentRect.width, height: entry.contentRect.height }
        })
        ro.observe(el)
      } else requestAnimationFrame(() => (size = { width: el.clientWidth, height: el.clientHeight }))
    }
    return () => {
      unseek()
      stop()
      ro?.disconnect()
    }
  })
  onChange(() => restartKey, restart)
  // A finished reveal lengthened past where it stands plays on from there.
  onChange(
    () => [duration, delay],
    () => elapsed > 0 && play(),
  )

  const effective = $derived(revealProgress(played, progress, easing, reverse))
  const mask = $derived(
    wipeStyle(effective, { cell, seed, direction, band, width: size.width, height: size.height }),
  )
  const dataState = $derived(revealState(effective))
  const style = $derived.by(() => {
    // A server's hidden reveal writes no mask: its stylesheet hides it only
    // where a script will play it (`DitherReveal.css`), so a page read
    // without one shows what the reveal holds.
    if (typeof window === "undefined" && dataState === "hidden") return undefined
    const m = mask
    return m ? styleText(wipeCss(m)) : undefined
  })
</script>

<div
  bind:this={wrapRef}
  class={cn("dk-reveal relative", className)}
  {style}
  data-reveal={dataState}
  aria-hidden={ariaHidden}
  data-phase={dataPhase}
>
  {@render children?.()}
</div>
