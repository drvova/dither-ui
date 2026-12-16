<!-- Text that selects itself on click (`user-select: all`) — license keys,
  tokens, one-tap copy targets. Wraps any inline content. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SelectableTextProps } from "./props"

  let { as = "span", class: className, children }: SelectableTextProps = $props()
</script>

<svelte:element this={as} class={cn("select-all", className)}>{@render children?.()}</svelte:element>
