<!-- Sized empty space for flex/grid rows, the alternative to magic margins.
  `axis="y"` (default) is vertical room, `axis="x"` is horizontal. Purely
  decorative: always aria-hidden. -->
<script lang="ts" module>
  // Literal class strings so Tailwind ships every variant.
  const SPACE = {
    xs: { y: "h-[4px]", x: "w-[4px]" },
    sm: { y: "h-[8px]", x: "w-[8px]" },
    md: { y: "h-[16px]", x: "w-[16px]" },
    lg: { y: "h-[24px]", x: "w-[24px]" },
    xl: { y: "h-[40px]", x: "w-[40px]" },
  } as const
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SpacerProps } from "./props"

  let { axis = "y", size = "md", class: className }: SpacerProps = $props()
</script>

<div aria-hidden="true" class={cn(SPACE[size][axis], "shrink-0", className)}></div>
