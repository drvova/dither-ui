<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { SHAPE_GRID, type ShapeGridProps } from "./shape-grid"

  let props: Classed<ShapeGridProps> = $props()
</script>

<Background spec={SHAPE_GRID} {props} />
