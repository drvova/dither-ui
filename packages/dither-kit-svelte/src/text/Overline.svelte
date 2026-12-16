<!-- The tiny uppercase eyebrow above section titles — 10px, open tracking,
  muted; the editorial "OVERLINE" register. `faint` shares the muted ink:
  no text in the kit drops under AA (4.5:1). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { OverlineProps } from "./props"

  let { class: className, children }: OverlineProps = $props()
</script>

<span class={cn("block text-[10px] uppercase tracking-[0.2em] text-muted-foreground", className)}>
  {@render children?.()}
</span>
