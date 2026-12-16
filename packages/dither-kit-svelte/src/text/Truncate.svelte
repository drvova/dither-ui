<!-- One-line ellipsis. Wraps any content in the `truncate` contract —
  `title` rides through so native tooltips stay available. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { TruncateProps } from "./props"

  let { as = "span", title, class: className, children }: TruncateProps = $props()
</script>

<svelte:element this={as} {title} class={cn("block truncate", className)}>{@render children?.()}</svelte:element>
