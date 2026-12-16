<!-- Container primitive: one element, one job; `class` carries the rest of
  the styling. `as` swaps the tag (div for blocks, span for inline contexts,
  section/article for landmarks) without touching the children. Unknown
  attrs (id, data-*, aria-*) fall through to the element untouched. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { BoxProps } from "./props"

  let { as = "div", class: className, children, ...rest }: BoxProps = $props()
</script>

<svelte:element this={as} {...rest} class={cn("", className)}>{@render children?.()}</svelte:element>
