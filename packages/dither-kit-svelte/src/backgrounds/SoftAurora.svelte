<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { SOFT_AURORA, type SoftAuroraProps } from "./soft-aurora"

  let props: Classed<SoftAuroraProps> = $props()
</script>

<Background spec={SOFT_AURORA} {props} />
