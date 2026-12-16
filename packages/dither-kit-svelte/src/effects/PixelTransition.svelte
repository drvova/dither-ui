<!-- A grid of `rows` x `cols` cells of `color` over the content that
  dissolve, cell by cell in a fixed order, on hover. -->
<script lang="ts">
  import { dissolveDelays } from "@dither-ui/kit/engine/effect-motion.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PixelTransitionProps } from "./props"
  import "@dither-ui/kit/engine/PixelTransition.css"

  let { rows = 6, cols = 10, color = "#111318", class: className, children }: PixelTransitionProps = $props()

  const cells = $derived(dissolveDelays(rows * cols))
</script>

<div class={cn("dither-pixeltrans relative overflow-hidden", className)}>{@render children?.()}<div
    class="pointer-events-none absolute inset-0 grid"
    style:grid-template-columns={`repeat(${cols}, 1fr)`}
    style:grid-template-rows={`repeat(${rows}, 1fr)`}
    aria-hidden="true"
  >{#each cells as delay, i (i)}<span
        class="dither-cell"
        style:background={color}
        style:transition-delay={`${delay}ms`}
      ></span>{/each}</div></div>
