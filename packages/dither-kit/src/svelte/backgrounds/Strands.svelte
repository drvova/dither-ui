<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { STRANDS, type StrandsProps } from "./strands"

  let props: Classed<StrandsProps> = $props()
</script>

<Background spec={STRANDS} {props} />
