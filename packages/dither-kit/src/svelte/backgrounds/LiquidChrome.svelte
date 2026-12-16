<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIQUID_CHROME, type LiquidChromeProps } from "./liquid-chrome"

  let props: Classed<LiquidChromeProps> = $props()
</script>

<Background spec={LIQUID_CHROME} {props} />
