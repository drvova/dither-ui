<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GRID_MOTION, type GridMotionProps } from "./grid-motion"

  let props: Classed<GridMotionProps> = $props()
</script>

<Background spec={GRID_MOTION} {props} />
