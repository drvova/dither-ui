<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { FLOW_FIELD, type FlowFieldProps } from "./flow-field"

  let props: Classed<FlowFieldProps> = $props()
</script>

<Background spec={FLOW_FIELD} {props} />
