<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { HYPERSPEED, type HyperspeedProps } from "./hyperspeed"

  let props: Classed<HyperspeedProps> = $props()
</script>

<Background spec={HYPERSPEED} {props} />
