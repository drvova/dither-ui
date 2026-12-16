<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { IRIDESCENCE, type IridescenceProps } from "./iridescence"

  let props: Classed<IridescenceProps> = $props()
</script>

<Background spec={IRIDESCENCE} {props} />
