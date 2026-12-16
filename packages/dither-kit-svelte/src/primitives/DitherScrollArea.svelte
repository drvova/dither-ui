<!-- A scrolling block with honest scrollbars: no canvas, just the house
  tokens. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherScrollAreaProps } from "./props"
  import "@dither-ui/kit/engine/DitherScrollArea.css"

  let { class: className, children }: DitherScrollAreaProps = $props()
</script>

<div class={cn("dk-scroll overflow-auto", className)}>{@render children?.()}</div>
