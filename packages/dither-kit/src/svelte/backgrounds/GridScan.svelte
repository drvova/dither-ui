<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GRID_SCAN, type GridScanProps } from "./grid-scan"

  let props: Classed<GridScanProps> = $props()
</script>

<Background spec={GRID_SCAN} {props} />
