<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LASER_FLOW, type LaserFlowProps } from "./laser-flow"

  let props: Classed<LaserFlowProps> = $props()
</script>

<Background spec={LASER_FLOW} {props} />
