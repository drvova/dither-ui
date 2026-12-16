<!-- Text that runs along a wave forever, a frame at a time while it is in
  view; directed by the kit clock, the run is a pure function of the
  moment. Reduced motion holds it still. -->
<script lang="ts" module>
  const d = "M -100 58 Q 25 18 150 58 T 400 58 T 650 58 T 900 58"
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import type { CurvedLoopProps } from "./props"
  import "@dither-ui/kit/engine/CurvedLoop.css"

  let { text = "DITHER UI · CANVAS + BAYER · ", speed = 60, class: className }: CurvedLoopProps = $props()

  const id = $props.id()
  const uid = `dither-curve-${id}`
  // Repeated enough to always cover the visible path plus one wrap unit.
  const content = $derived(text.repeat(10))

  let host: SVGSVGElement | undefined = $state()
  let measure: SVGTextElement | undefined = $state()
  let textPathEl: SVGTextPathElement | undefined = $state()
  let raf = 0
  let offset = 0
  let copyLen = 0
  let lastT = 0

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const el = textPathEl
    if (!el || !copyLen) return
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0
    lastT = now
    offset -= speed * dt
    while (offset <= -copyLen) offset += copyLen
    el.setAttribute("startOffset", String(offset))
  }

  function start() {
    if (raf || pixelPrefersReducedMotion()) return
    if (isDirected()) {
      seekTo(directedTime() ?? 0)
      return
    }
    raf = requestAnimationFrame(frame)
  }
  /** Directed (clock.ts): the scroll is a pure function of the moment. */
  function seekTo(ms: number) {
    stop()
    const el = textPathEl
    if (!el || !copyLen) return
    offset = -(((speed * ms) / 1000) % copyLen)
    el.setAttribute("startOffset", String(offset))
  }
  function stop() {
    if (!raf) return
    cancelAnimationFrame(raf)
    raf = 0
  }

  onMount(() => onSeek((ms) => (ms === null ? start() : seekTo(ms))))
  // A new text is measured again; directed, the moment is set out anew.
  $effect(() => {
    void text
    void speed
    copyLen = measure?.getComputedTextLength?.() || 0
    if (isDirected()) seekTo(directedTime() ?? 0)
  })
  useInviewLoop(() => host, start, stop)
</script>

<svg bind:this={host} viewBox="0 0 600 100" class={cn("w-full", className)} aria-label={text}
  ><defs><path id={uid} {d} fill="none" /></defs
  ><!-- hidden single copy, measured to wrap the scroll seamlessly --><text
    bind:this={measure}
    class="dither-curve-text"
    x="-9999"
    y="-9999">{text}</text
  ><text class="dither-curve-text" aria-hidden="true"
    ><textPath bind:this={textPathEl} href={`#${uid}`} startOffset="0">{content}</textPath></text
  ></svg
>
