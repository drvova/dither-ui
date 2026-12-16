<!-- A frame as the Studio draws it, wherever it stands (the canvas, the
  player): a reel playing its clips, else the frame itself. Its kit glyphs
  draw their own paths, never the site's sprite: a frame is drawn to a PNG
  and exported as a video, neither of which can fetch the file. -->
<script lang="ts">
  import { IconSprite } from "@dither-ui/kit"
  import type { Artboard } from "@/entities/artboard"
  import ReelRenderer from "./ReelRenderer.svelte"
  import StillFrame from "./StillFrame.svelte"

  let { artboard, canvas = false }: { artboard: Artboard; canvas?: boolean } = $props()
  const reel = $derived(artboard.widget?.kind === "reel" ? artboard.widget : null)
</script>

<IconSprite value={null}
  >{#if reel}<ReelRenderer {reel} artboardId={artboard.id} />{:else}<StillFrame {artboard} {canvas} />{/if}</IconSprite
>
