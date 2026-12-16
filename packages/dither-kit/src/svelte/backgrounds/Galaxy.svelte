<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { GALAXY, type GalaxyProps } from "./galaxy"

  let props: Classed<GalaxyProps> = $props()
</script>

<Background spec={GALAXY} {props} />
