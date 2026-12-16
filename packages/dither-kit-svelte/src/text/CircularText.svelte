<!-- Text set around a circle that turns, in CSS (`CircularText.css`). -->
<script lang="ts" module>
  const R = 40
  // Full circle as two arcs, drawn clockwise from the left point.
  const d = `M 50 50 m -${R} 0 a ${R} ${R} 0 1 1 ${R * 2} 0 a ${R} ${R} 0 1 1 -${R * 2} 0`
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CircularTextProps } from "./props"
  import "@dither-ui/kit/engine/CircularText.css"

  let { text = "DITHER · UI · TOOLKIT · ", duration = 12, size = 170, class: className }: CircularTextProps = $props()

  const id = $props.id()
  const uid = `dither-circle-${id}`
</script>

<div
  class={cn("inline-grid place-items-center", className)}
  style:width={`${size}px`}
  style:height={`${size}px`}
  aria-label={text}
>
  <svg
    viewBox="0 0 100 100"
    class="dither-circular-svg h-full w-full"
    style:animation-duration={`${duration}s`}
    aria-hidden="true"
  >
    <defs><path id={uid} {d} fill="none" /></defs><text class="dither-circular-text"
      ><textPath href={`#${uid}`} startOffset="0">{text}</textPath></text
    >
  </svg>
</div>
