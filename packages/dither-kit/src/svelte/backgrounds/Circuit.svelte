<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { CIRCUIT, type CircuitProps } from "./circuit"

  let props: Classed<CircuitProps> = $props()
</script>

<Background spec={CIRCUIT} {props} />
