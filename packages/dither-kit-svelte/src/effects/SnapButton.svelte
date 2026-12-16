<!-- Pull-to-confirm: drag the button past the threshold and let go to fire;
  short pulls spring home. 1:1 tracking, rubber-band past the line, and the
  border arms with the accent when the release would count. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { axisPull, softPull } from "@dither-ui/kit/engine/gesture.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SnapButtonProps } from "./props"

  let {
    threshold = 64,
    axis = "x",
    color = "green",
    disabled = false,
    class: className,
    onSnap,
    children,
    ...rest
  }: SnapButtonProps = $props()

  let dx = $state(0)
  let dy = $state(0)
  let dragging = $state(false)
  let pointerId = -1
  let sx = 0
  let sy = 0

  const armed = $derived(Math.hypot(dx, dy) >= threshold)

  function down(e: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    if (disabled) return
    dragging = true
    pointerId = e.pointerId
    sx = e.clientX
    sy = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!dragging || e.pointerId !== pointerId) return
    const [x, y] = axisPull(e.clientX - sx, e.clientY - sy, axis)
    dx = softPull(x, threshold)
    dy = softPull(y, threshold)
  }
  function up(e: PointerEvent) {
    if (!dragging || e.pointerId !== pointerId) return
    dragging = false
    if (armed) onSnap?.()
    dx = 0
    dy = 0
  }
  /** Keyboard path: Enter or Space fires without the pull. */
  function key(e: KeyboardEvent) {
    if (disabled) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onSnap?.()
    }
  }
  // Read in the page (a server has no preference to ask): it only matters
  // once a pull lets go.
  let still = $state(false)
  onMount(() => (still = pixelPrefersReducedMotion()))
</script>

<button
  {...rest}
  type="button"
  {disabled}
  class={cn(
    "inline-flex touch-none items-center gap-2 rounded-md border px-3.5 py-2 font-mono text-[12px] select-none",
    CONTROL_BUTTON,
    dragging ? "cursor-grabbing" : "cursor-grab",
    armed ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    "bg-card/60",
    className,
  )}
  style:transform={`translate(${dx}px, ${dy}px)`}
  style:transition={dragging || still ? "none" : "transform 300ms cubic-bezier(0.2, 1.4, 0.4, 1)"}
  style:border-color={armed ? cssColor(color) : "var(--border)"}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onkeydown={key}
  ><span
    aria-hidden="true"
    class="size-1.5 shrink-0 rounded-[1px] transition-colors"
    style:background={armed ? cssColor(color) : "var(--border)"}
  ></span>{#if children}{@render children()}{:else}Pull to confirm{/if}{#if armed}<span class="sr-only"
      >armed, release to confirm</span
    >{/if}</button
>
