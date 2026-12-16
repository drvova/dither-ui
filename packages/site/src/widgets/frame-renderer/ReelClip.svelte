<!-- One clip of a reel: the referenced frame at its own size, centred and
  scaled down (never up) to fit the reel's frame, rendered by the same
  renderers the Studio and the player use. -->
<script lang="ts">
  import type { Artboard } from "@/entities/artboard"
  import StillFrame from "./StillFrame.svelte"

  let { artboard, scale }: { artboard: Artboard; scale: number } = $props()
</script>

<div
  class="absolute top-1/2 left-1/2 bg-card/60 p-3 text-[13px] text-foreground"
  data-clip={artboard.id}
  style:width="{artboard.w}px"
  style:height="{artboard.h}px"
  style:transform="translate(-50%, -50%) scale({scale})"
>
  <StillFrame {artboard} />
</div>
