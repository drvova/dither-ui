<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { RADAR_SWEEP, type RadarSweepProps } from "./radar-sweep"

  let props: Classed<RadarSweepProps> = $props()
</script>

<Background spec={RADAR_SWEEP} {props} />
