<!-- Its content as a sticker, a corner that curls up as if to peel. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { StickerPeelProps } from "./props"
  import "@dither-ui/kit/engine/StickerPeel.css"

  let { class: className, children }: StickerPeelProps = $props()
</script>

<div class={cn("dither-sticker relative inline-block", className)}>
  <div class="relative z-[1]">{@render children?.()}</div><div
    class="dither-peel pointer-events-none absolute bottom-0 right-0"
    aria-hidden="true"
  ></div>
</div>
