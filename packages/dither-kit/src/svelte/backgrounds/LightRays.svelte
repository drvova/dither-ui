<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIGHT_RAYS, type LightRaysProps } from "./light-rays"

  let props: Classed<LightRaysProps> = $props()
</script>

<Background spec={LIGHT_RAYS} {props} />
