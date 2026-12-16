<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { SIDE_RAYS, type SideRaysProps } from "./side-rays"

  let props: Classed<SideRaysProps> = $props()
</script>

<Background spec={SIDE_RAYS} {props} />
