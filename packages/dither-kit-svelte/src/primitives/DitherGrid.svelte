<!-- Dashboard grid: auto-fit card columns by minimum width, or a fixed
  column count. Children span with plain col-span utilities. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherGridProps } from "./props"

  let { min = 240, cols, gap = "0.75rem", class: className, children }: DitherGridProps = $props()

  const columns = $derived(
    cols ? `repeat(${cols}, minmax(0, 1fr))` : `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`,
  )
</script>

<div class={cn("grid", className)} style:grid-template-columns={columns} style:gap>{@render children?.()}</div>
