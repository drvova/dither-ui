<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PIXEL_BLAST, type PixelBlastProps } from "./pixel-blast"

  let props: Classed<PixelBlastProps> = $props()
</script>

<Background spec={PIXEL_BLAST} {props} />
