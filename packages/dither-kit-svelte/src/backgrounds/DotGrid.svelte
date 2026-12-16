<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { DOT_GRID, type DotGridProps } from "./dot-grid"

  let props: Classed<DotGridProps> = $props()
</script>

<Background spec={DOT_GRID} {props} />
