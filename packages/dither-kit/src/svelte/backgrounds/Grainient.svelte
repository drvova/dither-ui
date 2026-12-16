<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GRAINIENT, type GrainientProps } from "./grainient"

  let props: Classed<GrainientProps> = $props()
</script>

<Background spec={GRAINIENT} {props} />
