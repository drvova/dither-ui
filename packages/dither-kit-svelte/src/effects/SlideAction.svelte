<!-- Slide-to-confirm: drag the thumb to the end of the track (or flick it;
  momentum projection counts) to fire, release early and it springs back.
  Enter or Space confirms without the slide. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pushSample, slideConfirms, slidePull, type VelocitySample } from "@dither-ui/kit/engine/gesture.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SlideActionProps } from "./props"

  let { label = "Slide to confirm", color = "green", disabled = false, class: className, onConfirm }: SlideActionProps =
    $props()

  let track: HTMLDivElement | undefined
  let thumb: HTMLButtonElement | undefined
  let x = $state(0)
  let travel = $state(1)
  let dragging = $state(false)
  let done = $state(false)
  // Asked of the browser, so once mounted: a server render has none to ask.
  let still = $state(false)
  onMount(() => (still = pixelPrefersReducedMotion()))
  let pid = -1
  let sx = 0
  let samples: VelocitySample[] = []

  function measure() {
    if (track && thumb) travel = Math.max(1, track.clientWidth - thumb.offsetWidth - 8)
  }
  function finish() {
    measure()
    x = travel
    done = true
    onConfirm?.()
    setTimeout(() => {
      done = false
      x = 0
    }, 900)
  }
  function down(e: PointerEvent) {
    if (disabled || done) return
    measure()
    dragging = true
    pid = e.pointerId
    sx = e.clientX - x
    samples = [{ t: e.timeStamp, p: e.clientX }]
    thumb?.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!dragging || e.pointerId !== pid) return
    const raw = e.clientX - sx
    x = slidePull(raw, travel)
    pushSample(samples, e.timeStamp, e.clientX)
  }
  function up(e: PointerEvent) {
    if (!dragging || e.pointerId !== pid) return
    dragging = false
    if (slideConfirms(x, travel, samples)) finish()
    else x = 0
  }
  /** Keyboard path: Enter or Space confirms without the slide. */
  function key(e: KeyboardEvent) {
    if (disabled || done) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      finish()
    }
  }
</script>

<div
  bind:this={track}
  class={cn(
    "relative flex h-10 w-64 touch-none items-center rounded-full border border-border/60 bg-card/60 px-1 select-none",
    className,
  )}
><span
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-10 text-center font-mono text-[12px] text-muted-foreground"
    style:opacity={x ? Math.max(0, 1 - x / (travel * 0.6)) : 1}>{label}</span
  ><button
    bind:this={thumb}
    type="button"
    {disabled}
    aria-label={label}
    class={cn(
      "grid size-8 shrink-0 place-items-center rounded-full text-[14px] text-background",
      CONTROL_BUTTON,
      dragging ? "cursor-grabbing" : "cursor-grab",
    )}
    style:background={cssColor(color)}
    style:transform={`translateX(${x}px)`}
    style:transition={dragging || still ? "none" : "transform 300ms cubic-bezier(0.2, 1.4, 0.4, 1)"}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onkeydown={key}>{done ? "✓" : "→"}</button
  >{#if done}<span class="sr-only" role="status">confirmed</span>{/if}</div>
