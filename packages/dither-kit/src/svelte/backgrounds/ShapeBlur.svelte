<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { SHAPE_BLUR, type ShapeBlurProps } from "./shape-blur"

  let props: Classed<ShapeBlurProps> = $props()
</script>

<Background spec={SHAPE_BLUR} {props} />
