<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PLASMA, type PlasmaProps } from "./plasma"

  let props: Classed<PlasmaProps> = $props()
</script>

<Background spec={PLASMA} {props} />
