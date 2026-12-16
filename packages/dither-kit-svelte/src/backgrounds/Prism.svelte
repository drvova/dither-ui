<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PRISM, type PrismProps } from "./prism"

  let props: Classed<PrismProps> = $props()
</script>

<Background spec={PRISM} {props} />
