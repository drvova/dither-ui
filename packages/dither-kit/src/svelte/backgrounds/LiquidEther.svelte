<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIQUID_ETHER, type LiquidEtherProps } from "./liquid-ether"

  let props: Classed<LiquidEtherProps> = $props()
</script>

<Background spec={LIQUID_ETHER} {props} />
