<!-- A row of names that loops sideways forever, in CSS (`LogoLoop.css`). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LogoLoopProps } from "./props"
  import "@dither-ui/kit/engine/LogoLoop.css"

  let { items = ["DITHER", "BAYER", "CANVAS", "SOLID", "PIXELS"], speed = 18, gap = 48, class: className }: LogoLoopProps =
    $props()

  // Duplicated once so translateX(-50%) wraps seamlessly.
  const loop = $derived([...items, ...items])
</script>

<div class={cn("overflow-hidden", className)} aria-hidden="true">
  <div class="dither-logoloop flex w-max" style:animation-duration={`${speed}s`}>
    {#each loop as it, i (i)}<span class="shrink-0 whitespace-nowrap" style:padding-right={`${gap}px`}>{it}</span
      >{/each}
  </div>
</div>
