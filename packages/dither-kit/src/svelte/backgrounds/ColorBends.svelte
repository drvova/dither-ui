<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { COLOR_BENDS, type ColorBendsProps } from "./color-bends"

  let props: Classed<ColorBendsProps> = $props()
</script>

<Background spec={COLOR_BENDS} {props} />
