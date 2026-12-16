<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { BALATRO, type BalatroProps } from "./balatro"

  let props: Classed<BalatroProps> = $props()
</script>

<Background spec={BALATRO} {props} />
