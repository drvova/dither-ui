<!-- Semantic heading with the site's scale baked in: h1 to h6 pick their
  own size and weight from the level (or from `size`, so the outline and the
  look part), `class` overrides anything below. -->
<script lang="ts" module>
  const LEVELS = {
    "1": "text-2xl tracking-tight font-medium",
    "2": "text-lg tracking-tight font-medium",
    "3": "text-base tracking-tight font-medium",
    "4": "text-sm font-medium",
    "5": "text-[13px] font-medium",
    "6": "text-[12px] font-medium",
  } as const
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { HeadingProps } from "./props"

  let { level = "2", size, class: className, children }: HeadingProps = $props()
</script>

<svelte:element this={`h${level}`} class={cn(LEVELS[size ?? level], className)}>
  {@render children?.()}
</svelte:element>
