<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { SILK, type SilkProps } from "./silk"

  let props: Classed<SilkProps> = $props()
</script>

<Background spec={SILK} {props} />
