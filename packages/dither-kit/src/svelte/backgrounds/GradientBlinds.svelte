<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GRADIENT_BLINDS, type GradientBlindsProps } from "./gradient-blinds"

  let props: Classed<GradientBlindsProps> = $props()
</script>

<Background spec={GRADIENT_BLINDS} {props} />
