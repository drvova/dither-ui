<!-- Quoted aside: real `<blockquote>` semantics with the editorial
  treatment, hairline left rule, muted register. Cite lives in the children
  (or the `cite` attr). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { BlockquoteProps } from "./props"

  let { class: className, children }: BlockquoteProps = $props()
</script>

<blockquote class={cn("border-l-2 border-border/60 pl-4 text-[13px] leading-relaxed text-muted-foreground", className)}>
  {@render children?.()}
</blockquote>
