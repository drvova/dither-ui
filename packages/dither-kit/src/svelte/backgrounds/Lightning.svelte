<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIGHTNING, type LightningProps } from "./lightning"

  let props: Classed<LightningProps> = $props()
</script>

<Background spec={LIGHTNING} {props} />
