<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { RIPPLE_GRID, type RippleGridProps } from "./ripple-grid"

  let props: Classed<RippleGridProps> = $props()
</script>

<Background spec={RIPPLE_GRID} {props} />
