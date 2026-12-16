<!-- A line whose letters thicken as the pointer nears them, a frame at a time
  while it is in view: the weight ramps with distance, no scale, so nothing
  reflows; good for a whole sentence. Reduced motion holds it still. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import type { VariableProximityProps } from "./props"
  import "@dither-ui/kit/engine/VariableProximity.css"

  let {
    text = "Move the cursor across this line to feel the weight shift",
    radius = 120,
    class: className,
  }: VariableProximityProps = $props()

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
      el.style.fontWeight = String(Math.round(300 + t * 600))
      el.style.opacity = String(0.55 + t * 0.45)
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
    if (pixelPrefersReducedMotion()) return
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerleave", onLeave)
    }
  })
  useInviewLoop(() => root, start, stop)
</script>

<!-- A space stays a plain space between the letters' spans, so the line
  breaks between words (never inside one); the letters are the root's
  only element children, which the frame walks. -->
<span bind:this={root} class={cn("inline", className)} aria-label={text}
  >{#each chars as ch, i (i)}{#if ch === " "}{" "}{:else}<span
        aria-hidden="true"
        class="dither-proximity-char"
        style:opacity={0.55}>{ch}</span
      >{/if}{/each}</span
>
