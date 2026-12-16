<!-- Clamped block with a real ellipsis after N lines (1–6). -->
<script lang="ts" module>
  // Literal classes so Tailwind ships every variant.
  const CLAMPS = {
    1: "line-clamp-1",
    2: "line-clamp-2",
    3: "line-clamp-3",
    4: "line-clamp-4",
    5: "line-clamp-5",
    6: "line-clamp-6",
  } as const
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LineClampProps } from "./props"

  let { lines = 3, as = "p", class: className, children, ...rest }: LineClampProps = $props()
</script>

<svelte:element this={as} {...rest} class={cn(CLAMPS[lines], className)}>{@render children?.()}</svelte:element>
