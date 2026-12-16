<!-- Invisible edge strip that opens a drawer on a directional swipe: swipe
  inward from the edge the drawer lives on. -->
<script lang="ts">
  import type { DitherSwipeAreaProps } from "./props"

  let { side = "right", size = 16, threshold = 24, disabled, onOpen }: DitherSwipeAreaProps = $props()

  let fired = false
  let start = 0

  const pos = (e: PointerEvent) => (side === "bottom" ? e.clientY : e.clientX)
  // Inward direction: from the right edge a leftward swipe (-x) opens, etc.
  const inwardSign = () => (side === "left" ? 1 : -1)

  function onDown(e: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (disabled) return
    fired = false
    start = pos(e)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function onMove(e: PointerEvent) {
    if (disabled || fired) return
    if ((pos(e) - start) * inwardSign() > threshold) {
      fired = true
      onOpen?.()
    }
  }
</script>

<div
  aria-hidden="true"
  class={`fixed z-40 touch-none ${
    side === "bottom" ? "inset-x-0 bottom-0" : side === "right" ? "inset-y-0 right-0" : "inset-y-0 left-0"
  }`}
  style:height={side === "bottom" ? `${size}px` : undefined}
  style:width={side === "bottom" ? undefined : `${size}px`}
  onpointerdown={onDown}
  onpointermove={onMove}
></div>
