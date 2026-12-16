<!-- A scrolling block with honest scrollbars: no canvas, just the house
  tokens. -->
<script lang="ts">
  import { cn } from "../../tailwind/lib.ts"
  import type { DitherScrollAreaProps } from "./props"
  import "../../engine/DitherScrollArea.css"

  let { class: className, children }: DitherScrollAreaProps = $props()
</script>

<div class={cn("dk-scroll overflow-auto", className)}>{@render children?.()}</div>
