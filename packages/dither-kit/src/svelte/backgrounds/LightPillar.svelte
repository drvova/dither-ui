<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIGHT_PILLAR, type LightPillarProps } from "./light-pillar"

  let props: Classed<LightPillarProps> = $props()
</script>

<Background spec={LIGHT_PILLAR} {props} />
