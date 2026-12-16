<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { FERROFLUID, type FerrofluidProps } from "./ferrofluid"

  let props: Classed<FerrofluidProps> = $props()
</script>

<Background spec={FERROFLUID} {props} />
