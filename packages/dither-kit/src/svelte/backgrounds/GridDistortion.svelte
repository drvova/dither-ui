<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GRID_DISTORTION, type GridDistortionProps } from "./grid-distortion"

  let props: Classed<GridDistortionProps> = $props()
</script>

<Background spec={GRID_DISTORTION} {props} />
