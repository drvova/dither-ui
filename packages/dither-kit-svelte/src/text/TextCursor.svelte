<!-- The text's letters trailing the pointer across the area, each easing
  after the one before, a frame at a time while it is in view; reduced
  motion holds them hidden. -->
<script lang="ts">
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import type { TextCursorProps } from "./props"

  let { text = "dither", class: className }: TextCursorProps = $props()

  const chars = $derived([...text])
  let area: HTMLDivElement | undefined = $state()
  let trail: HTMLDivElement | undefined = $state()
  let raf = 0
  const mouse = { x: 0, y: 0, active: false }
  // One trailing point per letter shown, however the text changed.
  const pos: { x: number; y: number }[] = []

  function onMove(e: PointerEvent) {
    const r = area?.getBoundingClientRect()
    if (!r) return
    mouse.x = e.clientX - r.left
    mouse.y = e.clientY - r.top
    mouse.active = true
  }
  function frame() {
    raf = requestAnimationFrame(frame)
    const kids = trail?.children
    if (!kids) return
    while (pos.length < kids.length) pos.push({ x: 0, y: 0 })
    pos.length = kids.length
    let tx = mouse.x
    let ty = mouse.y
    for (let i = 0; i < pos.length; i++) {
      pos[i]!.x += (tx - pos[i]!.x) * 0.35
      pos[i]!.y += (ty - pos[i]!.y) * 0.35
      const el = kids[i] as HTMLElement
      el.style.transform = `translate(${pos[i]!.x}px, ${pos[i]!.y}px) translate(-50%, -50%)`
      el.style.opacity = mouse.active ? String(1 - i / (pos.length + 1)) : "0"
      tx = pos[i]!.x
      ty = pos[i]!.y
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

  useInviewLoop(() => area, start, stop)
</script>

<!-- The pointer only steers a decorative trail: nothing here is operated, so
  the area takes no role (its twin's markup, kept). -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={area}
  class={cn("relative h-full w-full overflow-hidden", className)}
  aria-label={text}
  onpointermove={onMove}
  onpointerleave={() => (mouse.active = false)}
>
  <div bind:this={trail} aria-hidden="true">
    {#each chars as ch, i (i)}<span
        class="pointer-events-none absolute left-0 top-0 font-mono transition-opacity duration-200"
        style="opacity: 0">{ch === " " ? "\u00a0" : ch}</span
      >{/each}
  </div>
</div>
