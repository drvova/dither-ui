<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { METALLIC_PAINT, type MetallicPaintProps } from "./metallic-paint"

  let props: Classed<MetallicPaintProps> = $props()
</script>

<Background spec={METALLIC_PAINT} {props} />
