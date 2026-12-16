<!-- Inline highlight: the `<mark>` element with a neutral token wash (the
  colored variants ride in `class`). Neutral because house color comes from
  palette seeds, not hardcoded accents. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { HighlightProps } from "./props"

  let { class: className, children }: HighlightProps = $props()
</script>

<mark class={cn("rounded-sm bg-foreground/10 px-0.5 text-inherit", className)}>{@render children?.()}</mark>
