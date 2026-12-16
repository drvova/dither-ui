<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { ORB, type OrbProps } from "./orb"

  let props: Classed<OrbProps> = $props()
</script>

<Background spec={ORB} {props} />
