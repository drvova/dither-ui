<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PIXEL_SNOW, type PixelSnowProps } from "./pixel-snow"

  let props: Classed<PixelSnowProps> = $props()
</script>

<Background spec={PIXEL_SNOW} {props} />
