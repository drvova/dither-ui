<!-- Hairline rule. Horizontal renders a real `hr` (separator semantics come
  for free); vertical is a flex-row citizen that stretches to the row
  height. Both announce `role="separator"` with the right orientation. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DividerProps } from "./props"

  let { orientation = "horizontal", class: className }: DividerProps = $props()
</script>

<svelte:element
  this={orientation === "vertical" ? "div" : "hr"}
  role="separator"
  aria-orientation={orientation}
  class={cn(
    orientation === "vertical" ? "w-px self-stretch bg-border/60" : "h-px w-full border-0 bg-border/60",
    className,
  )}
></svelte:element>
