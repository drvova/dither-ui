<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { DARK_VEIL, type DarkVeilProps } from "./dark-veil"

  let props: Classed<DarkVeilProps> = $props()
</script>

<Background spec={DARK_VEIL} {props} />
