<!-- Letters that swell and thicken as the pointer nears them, a frame at a
  time while the line is in view; reduced motion holds them still. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import type { TextPressureProps } from "./props"
  import "@dither-ui/kit/engine/TextPressure.css"

  let { text = "Pressure", radius = 140, strength = 1, class: className }: TextPressureProps = $props()

  const chars = $derived([...text])
  let root: HTMLSpanElement | undefined = $state()
  let raf = 0
  let mx = -1e9
  let my = -1e9

  function onMove(e: PointerEvent) {
    mx = e.clientX
    my = e.clientY
  }
  function onLeave() {
    mx = -1e9
    my = -1e9
  }
  function frame() {
    raf = requestAnimationFrame(frame)
    const kids = root?.children
    if (!kids) return
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i] as HTMLElement
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const t = Math.max(0, 1 - Math.hypot(mx - cx, my - cy) / radius)
      const k = t * strength
      el.style.transform = `scale(${1 + k * 0.6})`
      el.style.fontWeight = String(Math.round(400 + k * 500))
    }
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

  onMount(() => {
    if (!pixelPrefersReducedMotion()) {
      window.addEventListener("pointermove", onMove, { passive: true })
      window.addEventListener("pointerleave", onLeave)
    }
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerleave", onLeave)
    }
  })
  useInviewLoop(() => root, start, stop)
</script>

<span bind:this={root} class={cn("inline-flex", className)} aria-label={text}
  >{#each chars as ch, i (i)}<span aria-hidden="true" class="dither-pressure-char inline-block"
      >{ch === " " ? "\u00a0" : ch}</span
    >{/each}</span
>
