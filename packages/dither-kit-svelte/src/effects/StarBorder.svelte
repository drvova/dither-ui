<!-- A border `thickness` px wide that glints of `color` travel along, one
  pass every `speed` seconds. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { StarBorderProps } from "./props"
  import "@dither-ui/kit/engine/StarBorder.css"

  let { color = "#7CFF67", speed = 6, thickness = 1, class: className, children }: StarBorderProps = $props()

  const glint = $derived(`radial-gradient(circle, ${color}, transparent 12%)`)
</script>

<div
  class={cn("dither-star-border relative inline-block overflow-hidden rounded-[14px]", className)}
  style:padding={`${thickness}px`}
><span
    class="star-strip star-bottom"
    style:background={glint}
    style:animation-duration={`${speed}s`}
    aria-hidden="true"
  ></span><span
    class="star-strip star-top"
    style:background={glint}
    style:animation-duration={`${speed}s`}
    aria-hidden="true"
  ></span><div class="relative z-[1] rounded-[13px] bg-background px-4 py-2">{@render children?.()}</div></div>
