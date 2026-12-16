<!-- One key, as a keycap: a `<kbd>` with a deeper bottom edge. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherKbdProps } from "./props"

  let { class: className, children }: DitherKbdProps = $props()
</script>

<kbd
  class={cn("rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground", className)}
  style:border-bottom-width="2px"
>{@render children?.()}</kbd>
