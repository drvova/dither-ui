<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { BEAMS, type BeamsProps } from "./beams"

  let props: Classed<BeamsProps> = $props()
</script>

<Background spec={BEAMS} {props} />
