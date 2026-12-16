<!-- Supporting text under a title or figure — the caption register of the
  type scale (11px, muted). `faint` shares the muted ink: no text in the
  kit drops under AA (4.5:1). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CaptionProps } from "./props"

  let { class: className, children }: CaptionProps = $props()
</script>

<span class={cn("block text-[11px] text-muted-foreground", className)}>{@render children?.()}</span>
