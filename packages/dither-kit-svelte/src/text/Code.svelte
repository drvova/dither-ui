<!-- Inline code — the `<code>` element in house chrome (small radius, card
  fill). For the copyable, highlighted block see CodeBlock in the app layer. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CodeProps } from "./props"

  let { class: className, children }: CodeProps = $props()
</script>

<code
  class={cn(
    "rounded border border-border/60 bg-card/60 px-1 py-px font-mono text-[12px] text-foreground/90",
    className,
  )}>{@render children?.()}</code
>
