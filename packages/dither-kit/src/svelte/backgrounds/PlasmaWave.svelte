<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PLASMA_WAVE, type PlasmaWaveProps } from "./plasma-wave"

  let props: Classed<PlasmaWaveProps> = $props()
</script>

<Background spec={PLASMA_WAVE} {props} />
